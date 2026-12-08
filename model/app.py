import os, random, tempfile
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
import cv2
import wfdb
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from torchvision import transforms
from torchvision.models import efficientnet_b0, EfficientNet_B0_Weights
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)
app.config['UPLOAD_FOLDER'] = r'uploads'
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# ── Config ────────────────────────────────────────────────────
DEVICE      = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
EMB_DIM     = 256
PROJ_DIM    = 128
THRESHOLD   = 0.92          
MODEL_PATH  = r'output\model.pth'
GALLERY_PATH= r'output\gallery.npy'
KEYS_DIR    = r'output\user_keys'

# ── Model Classes ──────────────────────────────────────────────
class CNNTransformerBranch(nn.Module):
    """
    Single-modality branch:
      EfficientNet-B0 CNN → flatten spatial patches → Transformer → mean pool → FC → L2 norm
    """
    def __init__(self, out_dim=128, freeze_cnn=True):
        super().__init__()
        
        base = efficientnet_b0(weights=EfficientNet_B0_Weights.IMAGENET1K_V1)
        self.cnn = base.features       
        self.pool = nn.AdaptiveAvgPool2d((4, 4))  
        
        self.set_cnn_grad(not freeze_cnn)
        
        encoder_layer = nn.TransformerEncoderLayer(
            d_model=1280, nhead=8, dim_feedforward=512,
            dropout=0.1, batch_first=True
        )
        self.transformer = nn.TransformerEncoder(encoder_layer, num_layers=2)
        
        self.fc = nn.Sequential(
            nn.Linear(1280, 256),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(256, out_dim)
        )

    def set_cnn_grad(self, requires_grad):
        for p in self.cnn.parameters():
            p.requires_grad = requires_grad

    def forward(self, x):
        x = self.cnn(x)            
        x = self.pool(x)           
        B, C, H, W = x.shape
        x = x.view(B, C, H*W)     
        x = x.permute(0, 2, 1)    
        x = self.transformer(x)   
        x = x.mean(dim=1)         
        x = self.fc(x)             
        return F.normalize(x, p=2, dim=1)  


class MultimodalBiometricModel(nn.Module):
    """
    Two branches (ECG + FP) fused by concatenation + attention-weighted projection.
    Output is an L2-normalized embedding vector.
    """
    def __init__(self, branch_dim=128, final_dim=256, freeze_cnn=True):
        super().__init__()
        self.ecg_branch = CNNTransformerBranch(out_dim=branch_dim, freeze_cnn=freeze_cnn)
        self.fp_branch  = CNNTransformerBranch(out_dim=branch_dim, freeze_cnn=freeze_cnn)
        
        self.fusion_gate = nn.Sequential(
            nn.Linear(branch_dim * 2, 2),
            nn.Softmax(dim=1)
        )
        
        self.fusion_fc = nn.Sequential(
            nn.Linear(branch_dim * 2, final_dim),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(final_dim, final_dim)
        )

    def set_cnn_grad(self, requires_grad):
        self.ecg_branch.set_cnn_grad(requires_grad)
        self.fp_branch.set_cnn_grad(requires_grad)

    def forward(self, ecg, fp):
        ecg_emb = self.ecg_branch(ecg)   
        fp_emb  = self.fp_branch(fp)     
        
        fused = torch.cat([ecg_emb, fp_emb], dim=1)  
        
        gates = self.fusion_gate(fused)              
        weighted = gates[:, 0:1] * ecg_emb + gates[:, 1:2] * fp_emb  
        fused_w  = torch.cat([weighted, fused[:, :128]], dim=1)        
        
        out = self.fusion_fc(fused)  
        return F.normalize(out, p=2, dim=1)  

# ── Load model once at startup ─────────────────────────────────
model = MultimodalBiometricModel(branch_dim=128, final_dim=EMB_DIM).to(DEVICE)
model.load_state_dict(torch.load(MODEL_PATH, map_location=DEVICE))
model.eval()

gallery = np.load(GALLERY_PATH, allow_pickle=True).item()
print(f"Model loaded. Gallery has {len(gallery)} enrolled users.")

# ── Transforms ────────────────────────────────────────────────
eval_tf = transforms.Compose([
    transforms.ToPILImage(),
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.5]*3, [0.5]*3),
])

# ── Helper functions ──────────────────────────────────────────
def ecg_files_to_image(hea_path):
    """Convert uploaded .hea/.dat pair to a numpy RGB image."""
    record_name = hea_path.replace('.hea', '')
    record = wfdb.rdrecord(record_name)
    signal = record.p_signal[:, 0]

    fig, ax = plt.subplots(figsize=(4, 2), dpi=56)
    ax.plot(signal, color='black', linewidth=0.8)
    ax.axis('off')
    plt.tight_layout(pad=0)

    tmp_path = hea_path.replace('.hea', '_ecg_tmp.png')
    plt.savefig(tmp_path, bbox_inches='tight', pad_inches=0)
    plt.close(fig)

    img = cv2.imread(tmp_path, cv2.IMREAD_COLOR)
    os.remove(tmp_path)
    return cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

def get_projection_matrix(user_id):
    key_path = os.path.join(KEYS_DIR, f'{user_id}.key')
    if not os.path.exists(key_path):
        return None
    with open(key_path) as f:
        seed = int(f.read().strip())
    rng = np.random.RandomState(seed)
    R = rng.randn(EMB_DIM, PROJ_DIM).astype(np.float32)
    R /= np.linalg.norm(R, axis=0, keepdims=True) + 1e-8
    return R

# ── Routes ────────────────────────────────────────────────────
@app.route('/')
def index():
    return render_template('index.html', enrolled_users=sorted(gallery.keys()))

@app.route('/api/authenticate', methods=['POST'])
def authenticate():
    user_id = request.form.get('user_id', '').strip()
    if not user_id.isdigit():
        return jsonify({'error': 'Invalid user ID', 'verified': False}), 400
    user_id = int(user_id)

    if user_id not in gallery:
        return jsonify({'error': f'User {user_id} is not enrolled', 'verified': False}), 404

    folder = app.config['UPLOAD_FOLDER']
    
    # Updated to match the frontend payload keys
    ecg_header = request.files.get('ecg_header')
    ecg_data = request.files.get('ecg_data')
    fingerprint = request.files.get('fingerprint')

    # Ensure all files are present before proceeding
    if not all([ecg_header, ecg_data, fingerprint]):
        return jsonify({'error': 'Missing required biometric files', 'verified': False}), 400

    hea_path = os.path.join(folder, secure_filename(ecg_header.filename))
    dat_path = os.path.join(folder, secure_filename(ecg_data.filename))
    fp_path  = os.path.join(folder, secure_filename(fingerprint.filename))

    ecg_header.save(hea_path)
    ecg_data.save(dat_path)
    fingerprint.save(fp_path)

    try:
        ecg_img = ecg_files_to_image(hea_path)
        fp_img  = cv2.cvtColor(cv2.imread(fp_path, cv2.IMREAD_COLOR), cv2.COLOR_BGR2RGB)

        R = get_projection_matrix(user_id)
        if R is None:
            return jsonify({'error': 'No key found for this user', 'verified': False}), 404

        ecg_t = eval_tf(ecg_img).unsqueeze(0).to(DEVICE)
        fp_t  = eval_tf(fp_img).unsqueeze(0).to(DEVICE)
        with torch.no_grad():
            emb = model(ecg_t, fp_t).cpu().numpy()[0]

        probe_template = emb @ R
        probe_template /= (np.linalg.norm(probe_template) + 1e-8)

        gallery_template = gallery[user_id]
        score = float(np.dot(probe_template, gallery_template))
        authenticated = score >= THRESHOLD

        # Updated JSON response to match the frontend expectations
        return jsonify({
            'user_id': user_id,
            'score': round(score, 4),
            'threshold': THRESHOLD,
            'verified': authenticated,
            'margin': round(score - THRESHOLD, 4),
            'message': f'Access granted — User {user_id}' if authenticated else 'Access denied'
        })

    finally:
        for p in [hea_path, dat_path, fp_path]:
            if os.path.exists(p):
                os.remove(p)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
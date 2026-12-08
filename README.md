# EcgAuth — Multimodal Cancelable Biometric Authentication

A research prototype for ECG + fingerprint verification using a dual-branch CNN–Transformer model, triplet-loss metric learning, user-specific random projection, and cosine-similarity matching.

> **Research limitation — read this before interpreting the results:** The training notebook constructs 90 *synthetic multimodal identities* by deterministically pairing ECG-ID subjects with FVC fingerprint subjects. The notebook explicitly says these ECG and fingerprint samples are not necessarily from the same real individuals. Therefore, the reported metrics evaluate the constructed pair identities in this experiment; they do **not** establish real-world cross-modal identity verification on a cohort whose ECG and fingerprints were collected from the same people.

## Contents

- [Overview](#overview)
- [How it works](#how-it-works)
- [Dataset construction and evaluation](#dataset-construction-and-evaluation)
- [Repository structure](#repository-structure)
- [Requirements](#requirements)
- [Setup on Windows](#setup-on-windows)
- [Prepare the model artifacts](#prepare-the-model-artifacts)
- [Run the application](#run-the-application)
- [Test authentication](#test-authentication)
- [API](#api)
- [Model artifacts and biometric data](#model-artifacts-and-biometric-data)
- [Known limitations and items to verify](#known-limitations-and-items-to-verify)
- [Dataset references](#dataset-references)

## Overview

EcgAuth combines two biometric modalities:

1. **ECG:** a waveform record supplied as a WFDB `.hea` header and `.dat` signal file.
2. **Fingerprint:** a fingerprint image supplied as `.tif`, `.tiff`, `.png`, or `.bmp`.

The backend extracts modality-specific features, forms a normalized embedding, applies a user-specific random projection to create a lower-dimensional template, and compares the result with the enrolled template using cosine similarity.

The repository contains the source code and training notebook. **Trained weights, enrolled templates, and projection keys are intentionally not included.** A fresh clone cannot perform real authentication until the required artifacts have been generated locally or obtained through an authorized private process.

## How it works

```mermaid
flowchart TD
    A[ECG record: .hea + .dat] --> B[ECG waveform plotted as image]
    C[Fingerprint image] --> D[Image preprocessing]
    B --> E[ECG EfficientNet-B0 + Transformer branch]
    D --> F[Fingerprint EfficientNet-B0 + Transformer branch]
    E --> G[Concatenate modality embeddings]
    F --> G
    G --> H[256-dimensional normalized embedding]
    H --> I[User-specific Gaussian random projection]
    I --> J[128-dimensional cancelable template]
    J --> K[Cosine similarity against enrolled gallery]
    K --> L[Compare score with threshold]
    L --> M[Access granted / denied]
```

### Model pipeline in the notebook

- Separate EfficientNet-B0 feature-extraction branches are used for ECG and fingerprint images.
- Each branch applies adaptive spatial pooling and a Transformer encoder before projecting to a 128-dimensional modality embedding.
- The two modality embeddings are concatenated and projected to a 256-dimensional normalized embedding.
- The training notebook uses triplet loss for metric learning.
- A user-specific Gaussian random projection maps the 256-dimensional embedding to a 128-dimensional cancelable template. The projection is recreated from a seed stored in that user's `.key` file.
- Verification compares the projected probe template with the enrolled gallery template using cosine similarity.

The random-projection mechanism is intended to support template revocation and user-specific templates. These properties should be treated as design goals of this prototype, not as a formal cryptographic or privacy guarantee.

## Dataset construction and evaluation

The notebook reads:

- **ECG-ID**: ECG records organized by `Person_*` folders.
- **FVC fingerprint datasets**: the notebook searches the FVC2000, FVC2002, and FVC2004 directories and their `DB1_B`–`DB4_B` subsets.

The notebook's saved run records:

| Item | Value |
|---|---:|
| ECG subjects found | 90 |
| Fingerprint subjects found | 120 |
| Constructed synthetic identities | 90 |
| Training identities | 62 |
| Validation identities | 13 |
| Test identities | 15 |
| Genuine comparisons | 15 |
| Impostor comparisons | 210 |
| Equal Error Rate (EER) | 3.33% |
| Best verification accuracy reported | 99.56% |
| Threshold reported by notebook | 0.8653 |
| Embedding dimension | 256 |
| Projected template dimension | 128 |

These values are transcribed from the saved notebook outputs; they have not been independently reproduced by this repository documentation. The verification evaluation contains 15 genuine and 210 impostor comparisons, so the results should be interpreted in the context of this experiment's limited test set. Do not describe the 99.56% figure as a clinically validated, production, or real-world population accuracy.

The notebook uses a user-level split (62/13/15) to avoid placing the same constructed identity in multiple splits. Because the two source modalities are paired synthetically, this split does not remove the cross-dataset identity limitation described above.

### Saved evaluation figures

![Training and validation loss](Model/output/training_curve.png)

![Verification evaluation plots](Model/output/evaluation_results.png)

## Repository structure

```text
EcgAuth/
├── README.md
├── .gitignore
├── frontend/                         # Next.js / React / TypeScript UI
│   ├── app/
│   │   ├── about/
│   │   ├── dashboard/
│   │   └── login/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── public/
│   ├── package.json
│   └── pnpm-lock.yaml
└── Model/
    ├── app.py                        # Flask inference API
    ├── test_cuda.py                  # CUDA diagnostic
    ├── requirements.txt              # Python / notebook dependencies
    ├── improved_biometric_pipeline.ipynb
    ├── UsersPaired.txt
    ├── templates/
    │   └── index.html
    └── output/
        ├── training_curve.png
        ├── evaluation_results.png
        └── split.json
```

The following runtime files are deliberately excluded from Git:

```text
Model/output/model.pth
Model/output/gallery.npy
Model/output/user_keys/*.key
Model/uploads/*
Model/ecg-id-database-1.0.0/
Model/archive/
```

## Requirements

### Frontend

- Node.js **20.9 or newer** (required by Next.js 16).
- pnpm (the repository includes `pnpm-lock.yaml`).

### Backend and training notebook

- Python 3.10 or 3.11 is recommended for reproducing the saved environment.
- PyTorch and a matching Torchvision build.
- CUDA-capable NVIDIA GPU is optional; the backend selects CPU when CUDA is unavailable.
- Dataset files are required to rerun training and enrollment.

The saved notebook output records PyTorch `2.5.1+cu121` and CUDA availability. Install a PyTorch/Torchvision pair matching your Python version and hardware by using the [official PyTorch installation selector](https://pytorch.org/get-started/locally/).

## Setup on Windows

Run commands from PowerShell. First clone the repository and enter it:

```powershell
git clone https://github.com/<YOUR_GITHUB_USERNAME>/EcgAuth.git
cd EcgAuth
```

### 1. Set up the Python environment

```powershell
cd Model
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

If PowerShell blocks virtual-environment activation, run this for the current terminal and retry activation:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

Install PyTorch and Torchvision separately using the [official selector](https://pytorch.org/get-started/locally/). The notebook's recorded environment used PyTorch 2.5.1 with CUDA 12.1; for a matching environment, use the corresponding Torch 2.5.1 / Torchvision 0.20.1 CUDA 12.1 builds if they are compatible with your machine.

Check CUDA safely:

```powershell
python -c "import torch; print('CUDA available:', torch.cuda.is_available()); print(torch.cuda.get_device_name(0) if torch.cuda.is_available() else 'Using CPU')"
```

### 2. Set up the frontend

Open a second PowerShell terminal at the repository root:

```powershell
cd frontend
corepack enable
pnpm install --frozen-lockfile
```

If you prefer npm, `npm install` can install the dependencies from `package.json`, but pnpm is the package manager represented by the committed lockfile.

## Prepare the model artifacts

The Flask backend loads these files immediately during startup:

```text
Model/output/model.pth
Model/output/gallery.npy
Model/output/user_keys/<user_id>.key
```

They are not stored in this public repository. If you have authorized access to the trained artifacts, place them at those exact paths. Otherwise, regenerate them by running the training and enrollment notebook.

### Dataset directory layout expected by the notebook

The notebook's default relative paths expect the datasets inside `Model/`:

```text
Model/
├── ecg-id-database-1.0.0/
│   ├── Person_01/
│   ├── Person_02/
│   └── ...
├── archive/
│   └── dataset/
│       ├── FVC2000/
│       │   ├── DB1_B/
│       │   ├── DB2_B/
│       │   └── ...
│       ├── FVC2002/
│       └── FVC2004/
└── improved_biometric_pipeline.ipynb
```

Obtain each dataset from its provider and follow its access, licensing, attribution, and use requirements. Do not upload the raw ECG or fingerprint data to this repository.

### Run the notebook

Start Jupyter from the `Model` directory so the notebook's relative dataset and output paths resolve as expected:

```powershell
cd Model
jupyter lab
```

Open `improved_biometric_pipeline.ipynb`, verify the `ECG_ROOT`, `FP_ROOT`, and `OUTPUT_DIR` variables near the configuration cell, and run the notebook cells in order. The training and enrollment sections are expected to generate the model weights, gallery, and per-user keys under `Model/output/`.

**Important:** Training is not required every time the application is started. Once the artifacts have been generated locally, retain them outside Git and reuse them for local inference.

## Run the application

The frontend and backend must run in separate terminals.

### Terminal 1 — Flask backend

```powershell
cd Model
.\.venv\Scripts\Activate.ps1
python app.py
```

The backend listens on:

- `http://127.0.0.1:5000/`
- Verification endpoint: `http://127.0.0.1:5000/verify`

Run `python app.py` from inside `Model/`, because the current backend uses relative paths such as `./output/model.pth`.

On first initialization, Torchvision may download the pretrained EfficientNet-B0 ImageNet weights if they are not already cached. Keep an internet connection available for that first initialization.

### Terminal 2 — Next.js frontend

```powershell
cd frontend
pnpm dev
```

Open:

```text
http://localhost:3000
```

The login page currently calls `http://localhost:5000/verify` directly. This is configured for local development. A deployed frontend needs a configurable backend URL, suitable CORS settings, and a deployed backend with access to the required model artifacts.

## Test authentication

On the login page, provide:

1. An enrolled numeric User ID that exists in the local gallery and has a matching key file.
2. The matching ECG `.hea` file.
3. The corresponding ECG `.dat` file. The `.hea` and `.dat` filenames must have the same base name (for example, `rec_2.hea` and `rec_2.dat`).
4. The corresponding fingerprint image (`.tif`, `.tiff`, `.png`, or `.bmp`).

Select **Login**. The frontend sends the files to the Flask `/verify` endpoint. The backend preprocesses the inputs, creates a projected probe template, compares it with the enrolled template, and returns the decision and score. The dashboard displays the result.

Use only test data that you are authorized to process. Do not commit uploaded biometric samples.

## API

### `POST /verify`

Multipart form fields:

| Field | Description |
|---|---|
| `user_id` | Numeric enrolled user ID |
| `hea_file` | ECG WFDB header file |
| `dat_file` | ECG WFDB signal file |
| `fp_file` | Fingerprint image |

Successful response shape:

```json
{
  "user_id": 3,
  "score": 0.91,
  "threshold": 0.92,
  "authenticated": false,
  "message": "Access denied"
}
```

The values above are illustrative response fields, not a measured test result. Error responses include an `error` field and an HTTP error status.

## Model artifacts and biometric data

The following files are excluded because they are generated model outputs or biometric-derived enrollment material:

- `model.pth`: trained model weights.
- `gallery.npy`: enrolled projected biometric templates.
- `user_keys/*.key`: per-user projection seeds/keys needed to recreate the user's projection matrix.
- Raw `.hea` / `.dat` ECG files and fingerprint images.
- Temporary files under `Model/uploads/`.

The backend temporarily writes uploaded files under `Model/uploads/` and removes them in its cleanup block after processing. This is a research prototype; do not treat that behavior as a security or privacy certification.

## Known limitations and items to verify

1. **Synthetic modality pairing:** ECG-ID and FVC subjects are paired deterministically to form synthetic identities. They are not documented as samples from the same real individuals.
2. **Threshold mismatch in the supplied source:** the notebook reports `0.8653`, while the current `Model/app.py` sets `THRESHOLD = 0.92`. Align the runtime threshold with the threshold selected for the evaluation before comparing live decisions with the notebook metrics. Update the frontend About page and documentation to match.
3. **Frontend informational-page figures:** review the existing About page before publishing. It currently says `90 Users Tested`, a `70/30` split, and `1,800 ECG Records` / `720 Fingerprints`; these do not match the notebook's saved 62/13/15 identity split and its dataset construction. The notebook also searches FVC2000, FVC2002, and FVC2004, not only FVC2002.
4. **Mock API file:** `frontend/api/authenticate.py` contains simulated/random-score authentication logic. The current login page calls `Model/app.py` at `http://localhost:5000/verify`; do not present the mock API as the trained-model inference backend.
5. **Development server configuration:** `Model/app.py` starts Flask with `debug=True` and enables broad CORS. This is suitable only for local development as currently configured; harden it before any public deployment.
6. **Model fusion implementation:** the current `app.py` defines a `fusion_gate` and computes `fused_w`, but the final projection uses `fused` rather than `fused_w`. Describe the currently executed forward pass as concatenation followed by projection unless the fusion code is corrected and retrained.
7. **Artifacts required at startup:** `Model/app.py` loads the weights and gallery when the module starts. Without the local artifact files, the backend will fail at startup even though the source code is present.

## Dataset references

- **ECG-ID Database, PhysioNet:** https://physionet.org/content/ecgiddb/1.0.0/ . Cite the dataset and its original contributor as directed by PhysioNet. The dataset page describes 310 ECG recordings from 90 volunteers.
- **FVC fingerprint datasets:** FVC2000, FVC2002, and FVC2004. See the IAPR TC4 fingerprint-dataset index and the dataset providers' pages for access and citation information: https://iapr-tc4.org/fingerprint-datasets/ . Access and redistribution conditions may differ by dataset; follow the provider's terms.

## License

No project-code license is specified in this repository yet. Add a `LICENSE` file only after choosing a license for your own code. A license for this repository does not override the original dataset providers' terms.

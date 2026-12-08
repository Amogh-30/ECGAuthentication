<div align="center">

# 🫀 EcgAuth

### Multimodal Cancelable Biometric Authentication

ECG + fingerprint verification using a dual-branch CNN–Transformer model, triplet-loss metric learning,<br>user-specific random projection (cancelable templates) and cosine-similarity matching.

![Status](https://img.shields.io/badge/status-research_prototype-orange)
![Python](https://img.shields.io/badge/Python-3.10%20%7C%203.11-3776AB?logo=python&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-2.5-EE4C2C?logo=pytorch&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3-000000?logo=flask&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

[Features](#features) · [Architecture](#system-architecture) · [Model](#model-architecture) · [Results](#dataset-construction-and-evaluation) · [Setup](#setup) · [Run](#run-the-application) · [Testing](#testing) · [API](#api-reference) · [Limitations](#known-limitations-and-issues) · [Future scope](#future-scope)

</div>

> [!IMPORTANT]
> **Research limitation: read this before you interpret the results.** The training notebook builds 90 *synthetic multimodal identities* by pairing ECG-ID subjects with FVC fingerprint subjects in a fixed order. The notebook says plainly that these ECG and fingerprint samples do not necessarily come from the same real person. The reported metrics therefore measure these constructed pair identities in this experiment. They do **not** show real-world cross-modal identity verification on a group whose ECG and fingerprints were collected from the same people.

---

## Table of contents

1. [Overview](#overview)
2. [Features](#features)
3. [Tech stack](#tech-stack)
4. [System architecture](#system-architecture)
5. [Model architecture](#model-architecture)
6. [Pipelines in detail](#pipelines-in-detail)
   - [ECG preprocessing](#1-ecg-preprocessing-signal--image)
   - [Identity construction and data split](#2-identity-construction-and-user-level-split)
   - [Triplet training](#3-triplet-training)
   - [Cancelable template (random projection)](#4-cancelable-template-random-projection)
   - [Enrollment](#5-enrollment)
   - [Verification](#6-verification-runtime)
   - [Revocation](#7-revocation)
7. [Frontend application](#frontend-application)
8. [Dataset construction and evaluation](#dataset-construction-and-evaluation)
9. [Repository structure](#repository-structure)
10. [Requirements](#requirements)
11. [Setup](#setup)
12. [Prepare the model artifacts](#prepare-the-model-artifacts)
13. [Run the application](#run-the-application)
14. [Testing](#testing)
15. [API reference](#api-reference)
16. [Model artifacts and biometric data](#model-artifacts-and-biometric-data)
17. [Troubleshooting](#troubleshooting)
18. [Known limitations and issues](#known-limitations-and-issues)
19. [Future scope](#future-scope)
20. [Dataset references](#dataset-references)
21. [License](#license)

---

## Overview

EcgAuth verifies a claimed identity using two biometric modalities together:

| Modality | Input format | Biometric category |
|---|---|---|
| **ECG (electrocardiogram)** | WFDB record: a `.hea` header file and its `.dat` signal file | Physiological, internal (hard to capture covertly) |
| **Fingerprint** | Image: `.tif`, `.tiff`, `.png` or `.bmp` | Morphological, external |

The system has three parts:

1. **Research and training pipeline** (`model/improved_biometric_pipeline.ipynb`). It converts ECG signals to images, builds paired identities, trains a dual-branch CNN–Transformer with triplet loss, enrolls users, evaluates verification performance and demonstrates template revocation.
2. **Inference API** (`model/app.py`). A Flask service that loads the trained model and the enrolled gallery, and exposes `POST /api/authenticate`.
3. **Web client** (`frontend/`). A Next.js 16 / React 19 app with a project landing page, a biometric login form and a results dashboard.

Matching never compares raw biometric data. Each request produces a 256-dimensional embedding, which a **user-specific, seed-derived random projection** turns into a 128-dimensional *cancelable template*. That template is compared with the enrolled template using cosine similarity against a threshold.

> [!NOTE]
> The repository contains source code and the training notebook. **Trained weights, enrolled templates and projection keys are deliberately left out.** A fresh clone cannot authenticate anyone until you generate those artifacts locally (see [Prepare the model artifacts](#prepare-the-model-artifacts)) or obtain them through an authorized private channel.

---

## Features

### Biometric and ML features

| Feature | Description | Where |
|---|---|---|
| **Multimodal fusion** | ECG and fingerprint each go through their own branch. The two embeddings are concatenated and projected into one shared 256-dimensional identity embedding. | `MultimodalBiometricModel` |
| **CNN + Transformer backbone** | An ImageNet-pretrained EfficientNet-B0 extracts local features. A 2-layer Transformer encoder models global relationships across 16 spatial patches. | `CNNTransformerBranch` |
| **Metric learning (triplet loss)** | The model learns *similarity* (anchor/positive/negative), not class labels, so it can produce embeddings for users it never saw in training. | Notebook cells 7–8 |
| **User-level data split** | Train, validation and test identities are disjoint (62/13/15), so the same identity never appears in more than one split. | Notebook cell 4 |
| **Two-phase fine-tuning** | The CNN is frozen for the first 8 epochs to warm up the Transformer and FC layers, then everything is fine-tuned at one tenth of the learning rate. | Notebook cell 8 |
| **Data augmentation** | ECG: small affine shifts plus brightness/contrast jitter. Fingerprint: ±10° rotation plus translation. | Notebook cell 5 |
| **Cancelable templates** | Each user has a 6-digit seed in `<user_id>.key`. The seed regenerates a 256×128 Gaussian projection matrix. Only the projected template is stored. | `get_projection_matrix` |
| **Revocation** | Replacing a user's key makes their old template useless. In the notebook demo the score drops from 0.9759 to 0.0853. | Notebook cell 14 |
| **Robust enrollment** | The gallery template is the normalized mean of 9 embeddings (3 ECG × 3 fingerprint samples). | `enroll_user` |
| **Evaluation suite** | Genuine/impostor score sets, ROC curve, EER, best-accuracy threshold and score-distribution plots. | Notebook cells 12–13 |

### Application features

| Feature | Description |
|---|---|
| **REST verification endpoint** | `POST /api/authenticate` accepts a multipart upload and returns a JSON decision with score, threshold and margin. |
| **Raw ECG on upload** | The backend reads the uploaded WFDB record and renders it to an image exactly as training did, so you never pre-process anything by hand. |
| **Ephemeral uploads** | Uploaded files go to `model/uploads/` and are deleted in a `finally` block once the request is processed. |
| **Automatic device selection** | Runs on CUDA when available, otherwise on CPU. |
| **Landing / About page** | Hero, metrics strip, system-overview timeline, problem statement, dataset and results cards, privacy-properties table and tech stack. |
| **Biometric login form** | User ID plus three drag-target upload zones, with client-side checks (all files present, `.hea`/`.dat` base names match). |
| **Results dashboard** | Access Granted/Denied card, Score / Threshold / Margin tiles, a −1…+1 score visualiser with a threshold marker, and a plain-language explanation. |
| **Light / dark / system theme** | `next-themes` with an animated sun/moon toggle. |
| **Interactive visuals** | Mouse-following "aurora" gradient background and an animated sliding-pill navigation bar. |

---

## Tech stack

| Layer | Technologies |
|---|---|
| **Deep learning** | PyTorch 2.5 (CUDA 12.1 in the recorded run), Torchvision (EfficientNet-B0, `IMAGENET1K_V1` weights) |
| **Signal and image processing** | `wfdb` (PhysioNet WFDB reader), Matplotlib (ECG rendering, Agg backend), OpenCV |
| **Evaluation** | scikit-learn (`roc_curve`, `accuracy_score`), NumPy, pandas, joblib |
| **Backend** | Flask 3, flask-cors, Werkzeug `secure_filename` |
| **Notebook** | JupyterLab 4 |
| **Frontend** | Next.js 16.2 (App Router), React 19.2, TypeScript 5.7 |
| **UI** | Tailwind CSS 4, shadcn/ui (New York style) on Radix primitives, lucide-react icons, next-themes, tw-animate-css |
| **Telemetry** | `@vercel/analytics` (active only when deployed on Vercel) |

---

## System architecture

### High-level component view

```mermaid
flowchart LR
    subgraph Client["🖥️ Browser — Next.js frontend (localhost:3000)"]
        A1["/about<br/>Landing page"]
        A2["/login<br/>User ID + .hea + .dat + fingerprint"]
        A3["/dashboard<br/>Decision, score, threshold, margin"]
        SS[("sessionStorage<br/>authResult")]
        A1 -->|Get Started| A2
        A2 -->|write result| SS
        SS -->|read result| A3
        A3 -->|Logout| A2
    end

    subgraph Server["🐍 Flask inference API (localhost:5000)"]
        R1["POST /api/authenticate"]
        PRE["Preprocessing<br/>WFDB → ECG image<br/>fingerprint → RGB"]
        M["MultimodalBiometricModel<br/>(PyTorch, CPU/CUDA)"]
        P["User-specific random projection<br/>256 → 128"]
        CMP["Cosine similarity<br/>vs. threshold"]
        UP[("uploads/<br/>temporary files")]
        R1 --> UP --> PRE --> M --> P --> CMP
    end

    subgraph Artifacts["📦 Local artifacts — model/output/ (not in Git)"]
        W[("model.pth<br/>trained weights")]
        G[("gallery.npy<br/>enrolled templates")]
        K[("user_keys/&lt;id&gt;.key<br/>projection seeds")]
    end

    subgraph Research["📓 Offline training — Jupyter"]
        NB["improved_biometric_pipeline.ipynb"]
        DS[("ECG-ID + FVC 2000/2002/2004<br/>datasets")]
        DS --> NB
    end

    A2 -- "multipart/form-data" --> R1
    CMP -- "JSON {verified, score, threshold, margin}" --> A2
    NB -- "train" --> W
    NB -- "enroll" --> G
    NB -- "generate seeds" --> K
    W -. "loaded at startup" .-> M
    G -. "loaded at startup" .-> CMP
    K -. "read per request" .-> P
```

### Request lifecycle (sequence)

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant FE as Next.js /login
    participant API as Flask /api/authenticate
    participant FS as uploads/ (temp)
    participant NN as CNN–Transformer model
    participant KS as user_keys/<id>.key
    participant GL as gallery.npy (in memory)

    U->>FE: Enter User ID, choose .hea, .dat, fingerprint
    FE->>FE: Validate: all fields present, .hea/.dat base names match
    FE->>API: POST multipart {user_id, ecg_header, ecg_data, fingerprint}
    API->>API: Validate user_id is numeric and enrolled
    API->>FS: Save the 3 files (secure_filename)
    API->>API: wfdb.rdrecord → lead 0 → plot → PNG → RGB array
    API->>API: Read fingerprint → RGB array
    API->>KS: Read seed → regenerate R (256×128)
    API->>NN: eval transform (224×224, normalize) → forward(ecg, fp)
    NN-->>API: 256-d L2-normalized embedding
    API->>API: probe = normalize(embedding @ R)
    API->>GL: Fetch enrolled 128-d template
    API->>API: score = probe · template, verified = score ≥ THRESHOLD
    API->>FS: Delete temporary files (finally)
    API-->>FE: 200 JSON {user_id, score, threshold, verified, margin, message}
    FE->>FE: sessionStorage.setItem("authResult")
    FE-->>U: Redirect to /dashboard (Access Granted / Denied)
```

---

## Model architecture

Each modality goes through an **identical but independently weighted** branch. Tensor shapes assume batch size `B` and 224×224 RGB input.

```mermaid
flowchart TB
    subgraph ECG["ECG branch — CNNTransformerBranch"]
        e0["ECG image<br/>B × 3 × 224 × 224"] --> e1["EfficientNet-B0 features<br/>(ImageNet pretrained)<br/>B × 1280 × 7 × 7"]
        e1 --> e2["AdaptiveAvgPool2d(4,4)<br/>B × 1280 × 4 × 4"]
        e2 --> e3["Reshape to 16 patch tokens<br/>B × 16 × 1280"]
        e3 --> e4["TransformerEncoder<br/>2 layers · 8 heads · FFN 512 · dropout 0.1<br/>B × 16 × 1280"]
        e4 --> e5["Mean pool over tokens<br/>B × 1280"]
        e5 --> e6["FC 1280→256 · ReLU · Dropout 0.3 · FC 256→128"]
        e6 --> e7["L2 normalize<br/>B × 128"]
    end

    subgraph FP["Fingerprint branch — CNNTransformerBranch"]
        f0["Fingerprint image<br/>B × 3 × 224 × 224"] --> f1["EfficientNet-B0 features<br/>B × 1280 × 7 × 7"]
        f1 --> f2["AdaptiveAvgPool2d(4,4)"]
        f2 --> f3["16 patch tokens<br/>B × 16 × 1280"]
        f3 --> f4["TransformerEncoder<br/>2 layers · 8 heads"]
        f4 --> f5["Mean pool<br/>B × 1280"]
        f5 --> f6["FC 1280→256→128"]
        f6 --> f7["L2 normalize<br/>B × 128"]
    end

    e7 --> C["Concatenate<br/>B × 256"]
    f7 --> C
    C --> F["fusion_fc<br/>FC 256→256 · ReLU · Dropout 0.2 · FC 256→256"]
    F --> N["L2 normalize<br/>256-d identity embedding"]
    N --> RP["× R_user (256 × 128)<br/>seeded Gaussian, column-normalized"]
    RP --> T["L2 normalize<br/>128-d cancelable template"]

    C -. "computed but unused<br/>(see Known issues)" .-> GATE["fusion_gate<br/>Linear 256→2 · Softmax"]
```

| Property | Value |
|---|---|
| Total parameters | 40,374,266 |
| Trainable while CNN is frozen | 32,359,170 |
| Branch embedding size | 128 per modality |
| Fused embedding size (`EMB_DIM`) | 256 |
| Cancelable template size (`PROJ_DIM`) | 128 |
| Similarity measure | Cosine (dot product of L2-normalized vectors) |

> [!NOTE]
> The class docstring describes "concatenation + attention-weighted projection", and the model defines `fusion_gate` and computes `fused_w`. However, `forward()` passes the plain concatenation `fused` into `fusion_fc`, so the gate has no effect on the output. The diagram shows the forward pass that actually runs. Keep `fusion_gate` in the class, or `load_state_dict` will fail against the saved weights.

### Training hyperparameters

| Hyperparameter | Value |
|---|---|
| Epochs | 30 |
| Batch size | 16 (reduce to 8 if GPU memory is short) |
| Optimizer | AdamW, lr = 1e-4 (phase 1) → 1e-5 (phase 2) |
| LR scheduler | `ReduceLROnPlateau` (factor 0.5, patience 4) on validation loss |
| CNN unfreeze epoch | 8 (phase 2 starts at epoch 9) |
| Triplet margin | 0.5 (Euclidean distance on L2-normalized embeddings) |
| Gradient clipping | max-norm 5.0 |
| Seed | 42 (Python, NumPy, Torch; cuDNN deterministic) |
| Checkpointing | Best validation loss saved to `output/model.pth` (epoch 26, val loss 0.0365) |

---

## Pipelines in detail

### End-to-end research pipeline

```mermaid
flowchart LR
    S1["ECG-ID WFDB records<br/>Person_01 … Person_90"] --> S2["Cell 2.5<br/>Render lead 0 to PNG"]
    S3["FVC 2000/2002/2004<br/>DB1_B … DB4_B"] --> S4["Cell 3<br/>Group by subject ID<br/>(120 subjects)"]
    S2 --> S5["Cell 3<br/>Deterministic 1:1 pairing<br/>→ 90 synthetic identities"]
    S4 --> S5
    S5 --> S6["Cell 4<br/>User-level split<br/>62 / 13 / 15"]
    S6 --> S7["Cells 5–8<br/>Triplet dataset + two-phase training"]
    S7 --> S8[("model.pth")]
    S8 --> S9["Cell 11<br/>Enroll the 15 test users"]
    S9 --> S10[("gallery.npy<br/>user_keys/*.key")]
    S10 --> S11["Cells 12–13<br/>Genuine/impostor scores, ROC, EER"]
    S11 --> S12["Cell 14<br/>Revocation demo"]
    S12 --> S13["Cell 15–16<br/>Summary + probe list<br/>(UsersPaired.txt)"]
```

### 1. ECG preprocessing (signal → image)

The model treats the ECG as an image. The **same** rendering runs during training (notebook cell 2.5) and at inference (`ecg_files_to_image` in `app.py`):

1. `wfdb.rdrecord(<record>)` reads the record named in the `.hea` header. The header refers to the `.dat` file by name.
2. Only **lead 0** of the physical signal (`p_signal[:, 0]`) is used.
3. The signal is plotted with Matplotlib (`figsize=(4, 2)`, `dpi=56`, black line of width 0.8, axes off, tight bounding box) and saved as a PNG.
4. The PNG is loaded with OpenCV, converted BGR → RGB, resized to 224×224 and normalized with mean 0.5 and std 0.5 per channel.

### 2. Identity construction and user-level split

- 90 ECG subjects are paired with the first 90 of 120 sorted FVC fingerprint subject keys (`FVC<year>/<DB>/<subject>`): ECG `Person_01` with fingerprint subject 0, and so on. The pairing is fixed and deterministic.
- User IDs are shuffled with seed 42 and split **at the identity level**: 70% train (62), 15% validation (13), the rest test (15). The split is saved to `output/split.json`.

### 3. Triplet training

- **Sample space:** every ECG image × every fingerprint image of the same identity (1,712 training and 440 validation anchors).
- **Anchor:** one (ECG, FP) pair of identity A. **Positive:** a random different (ECG, FP) pair of A. **Negative:** a random (ECG, FP) pair of a different identity B.
- **Loss:** `mean(ReLU(‖a−p‖₂ − ‖a−n‖₂ + 0.5))`.
- **Phase 1 (epochs 1–8):** EfficientNet frozen, Transformer and FC heads trained at lr 1e-4.
- **Phase 2 (epochs 9–30):** everything unfrozen, a fresh AdamW at lr 1e-5.

### 4. Cancelable template (random projection)

```mermaid
flowchart LR
    K["user_keys/&lt;id&gt;.key<br/>6-digit seed"] --> RNG["np.random.RandomState(seed)"]
    RNG --> R["R = randn(256, 128)<br/>columns L2-normalized"]
    E["256-d embedding"] --> MUL["embedding @ R"]
    R --> MUL
    MUL --> NRM["L2 normalize"]
    NRM --> T["128-d cancelable template"]
```

- The projection **matrix is never stored**. It is regenerated from the seed whenever it is needed.
- Different seeds give different templates for the same biometric. This is what the design relies on for **revocability** and **unlinkability**.
- Going from 256 to 128 dimensions is many-to-one, which is the basis for the **non-invertibility** claim. Treat these as *design goals*, not formal cryptographic guarantees (see [Known limitations](#known-limitations-and-issues)).

### 5. Enrollment

For each enrolled user (in the notebook: the 15 test identities the model never saw during training):

1. Take the first 3 ECG images and the first 3 fingerprint images (sorted file order).
2. Extract embeddings for all 9 combinations.
3. Average them, L2-normalize, then project with the user's key → 128-d template.
4. Store `{user_id: template}` in `output/gallery.npy`.

### 6. Verification (runtime)

`app.py` repeats the probe side of the pipeline for one uploaded sample: render ECG → transform → model → embedding → user-key projection → cosine similarity with `gallery[user_id]` → compare against `THRESHOLD`.

### 7. Revocation

```mermaid
sequenceDiagram
    participant Admin
    participant Keys as user_keys/<id>.key
    participant Gallery as gallery.npy
    Admin->>Keys: revoke_user_key(id) — write a new random seed
    Note over Keys,Gallery: Old template was built with the old R.<br/>New probes use the new R → score ≈ 0 (0.9759 → 0.0853 in the demo)
    Admin->>Gallery: Re-run enroll_user(id) with the new key
    Note over Gallery: New template matches again
```

---

## Frontend application

| Route | File | Description |
|---|---|---|
| `/` | `app/page.tsx` | Server redirect to `/about`. |
| `/about` | `app/about/page.tsx` | Landing page: hero with **Get Started** (→ `/login`) and **View Results**, a metrics strip, a five-step system overview, "The Problem" cards (spoofing, template theft, cross-database tracking, low accuracy), dataset and results cards, a privacy-properties table and the tech stack. |
| `/login` | `app/login/page.tsx` | User ID field plus upload zones for ECG header (`.hea`), ECG data (`.dat`) and fingerprint (`.tif`, `.tiff`, `.png`, `.bmp`). Checks inputs, posts `FormData` to `http://localhost:5000/api/authenticate`, saves the result in `sessionStorage` and opens `/dashboard`. |
| `/dashboard` | `app/dashboard/page.tsx` | Reads `authResult` from `sessionStorage` and shows the granted/denied card, the Score / Threshold / Margin tiles, a −1.0…+1.0 score bar with a threshold line, an explanation and a **Logout** button. |

Shared components:

- `components/navbar.tsx`: logo, About/Login links with an animated sliding pill, and a theme toggle.
- `components/aurora-background.tsx`: three blurred gradient blobs that follow the mouse at different easing speeds.
- `components/theme-provider.tsx`: `next-themes` wrapper (class attribute, `system` by default).
- `components/ui/*`: the generated shadcn/ui component library. Most of these components aren't used by the current pages yet.

---

## Dataset construction and evaluation

The notebook reads:

- **ECG-ID** records organized in `Person_*` folders.
- **FVC fingerprint datasets**: FVC2000, FVC2002 and FVC2004, each with `DB1_B`–`DB4_B` subsets.

Recorded results of the saved notebook run:

| Item | Value |
|---|---:|
| ECG subjects found | 90 |
| Fingerprint subjects found | 120 |
| Constructed synthetic identities | 90 |
| Training / validation / test identities | 62 / 13 / 15 |
| Training / validation triplet anchors | 1,712 / 440 |
| Genuine comparisons | 15 |
| Impostor comparisons | 210 |
| **Equal Error Rate (EER)** | **3.33%** |
| **Best verification accuracy** | **99.56%** |
| EER / best-accuracy threshold | 0.8653 |
| Mean genuine score | 0.8911 |
| Mean impostor score | −0.0085 |
| Score separation (genuine − impostor) | 0.8996 |
| Revocation demo (user 80) | 0.9759 → 0.0853 |
| Embedding / template dimension | 256 / 128 |

These values are copied from the saved notebook outputs and were not independently reproduced for this documentation. The evaluation has only **15 genuine and 210 impostor comparisons**: one probe per test user, scored against every gallery template. At this sample size a single genuine rejection moves the EER by several percentage points. Do not describe 99.56% as clinically validated, production-grade or real-world population accuracy.

The user-level split (62/13/15) keeps each constructed identity in a single split. Because the two modalities are paired synthetically, the split does not remove the cross-dataset identity limitation described above.

### Saved evaluation figures

![Training and validation loss](docs/training_curve.png)

*Triplet loss per epoch. The dotted line marks the CNN unfreeze at epoch 8.*

![Verification evaluation plots](docs/evaluation_results.png)

*Left: genuine vs. impostor cosine-score distributions with the EER threshold. Centre: ROC curve with the EER point. Right: training curves.*

---

## Repository structure

```text
ECGAuthentication/
├── README.md
├── .gitignore                         # Excludes datasets, weights, templates, keys, uploads, node_modules
├── docs/
│   ├── training_curve.png             # Saved training/validation loss curve
│   └── evaluation_results.png         # Score distribution, ROC, training curves
├── frontend/                          # Next.js 16 / React 19 / TypeScript UI
│   ├── app/
│   │   ├── layout.tsx                 # Root layout: Inter font, ThemeProvider, AuroraBackground, Analytics
│   │   ├── page.tsx                   # Redirects "/" → "/about"
│   │   ├── globals.css                # Tailwind v4 theme tokens (light/dark)
│   │   ├── about/page.tsx             # Landing / project overview
│   │   ├── login/page.tsx             # Biometric login form → Flask API
│   │   └── dashboard/page.tsx         # Authentication result view
│   ├── components/
│   │   ├── navbar.tsx
│   │   ├── aurora-background.tsx
│   │   ├── theme-provider.tsx
│   │   └── ui/                        # shadcn/ui components
│   ├── hooks/                         # use-mobile, use-toast
│   ├── lib/utils.ts                   # cn() class-name helper
│   ├── public/                        # Icons and placeholder images
│   ├── styles/globals.css             # Unused alternate stylesheet (shadcn default)
│   ├── components.json                # shadcn/ui config
│   ├── next.config.mjs                # ignoreBuildErrors, unoptimized images
│   ├── vercel.json
│   ├── package.json
│   ├── pnpm-lock.yaml
│   └── package-lock.json
└── model/
    ├── app.py                         # Flask inference API
    ├── improved_biometric_pipeline.ipynb  # Training, enrollment, evaluation, revocation
    ├── requirements.txt               # Python deps (install torch/torchvision separately)
    ├── test_cuda.py                   # CUDA diagnostic
    ├── UsersPaired.txt                # Enrolled test users → ECG folder, FP subject, probe files
    ├── templates/
    │   └── index.html                 # Minimal Flask-served page (outdated, see Known issues)
    ├── output/                        # Generated locally, git-ignored
    │   ├── model.pth
    │   ├── gallery.npy
    │   ├── split.json
    │   ├── training_curve.png
    │   ├── evaluation_results.png
    │   └── user_keys/<user_id>.key
    └── uploads/                       # Temporary request files, git-ignored
```

The following paths are deliberately excluded from Git (see `.gitignore`):

```text
model/output/
model/uploads/
model/ecg-id-database-1.0.0/
model/archive/
model/datasets/
Data/
DATASET/
*.pth *.pt *.ckpt *.onnx *.npy *.npz *.hea *.dat *.tif *.tiff
```

---

## Requirements

### Frontend

- Node.js **20.9 or newer** (required by Next.js 16).
- pnpm (the repository ships `pnpm-lock.yaml`); npm also works.

### Backend and training notebook

- Python **3.10 or 3.11** is recommended to match the saved environment.
- PyTorch with a matching Torchvision build. The recorded run used PyTorch `2.5.1+cu121`.
- An NVIDIA GPU with CUDA is optional for inference (the backend falls back to CPU) and strongly recommended for training.
- The ECG-ID and FVC datasets are needed to retrain and re-enroll.
- Internet access on first start, so Torchvision can download the EfficientNet-B0 ImageNet weights (~20 MB) into the Torch cache.

---

## Setup

Run these commands in PowerShell on Windows. Clone the repository first:

```powershell
git clone https://github.com/Amogh-30/ECGAuthentication.git
cd ECGAuthentication
```

### 1. Python environment

```powershell
cd model
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

If PowerShell blocks virtual-environment activation, allow it for the current terminal and try again:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

Install PyTorch and Torchvision separately with the [official selector](https://pytorch.org/get-started/locally/). To match the recorded environment (CUDA 12.1):

```powershell
pip install torch==2.5.1 torchvision==0.20.1 --index-url https://download.pytorch.org/whl/cu121
```

Use the CPU index (`https://download.pytorch.org/whl/cpu`) on machines without an NVIDIA GPU.

<details>
<summary><b>macOS / Linux equivalent</b></summary>

```bash
cd model
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
pip install torch torchvision   # choose the right build at pytorch.org
```

`app.py` uses Windows-style relative paths (`output\model.pth`). On macOS and Linux, change `MODEL_PATH`, `GALLERY_PATH` and `KEYS_DIR` to `os.path.join('output', ...)` before you run the backend. See [Known limitations](#known-limitations-and-issues).

</details>

### 2. Frontend

Open a second terminal at the repository root:

```powershell
cd frontend
corepack enable
pnpm install --frozen-lockfile
```

With npm instead: `npm install`.

---

## Prepare the model artifacts

The Flask backend loads these files **as soon as it starts**:

```text
model/output/model.pth
model/output/gallery.npy
model/output/user_keys/<user_id>.key
```

They are not in the public repository. If you have authorized access to trained artifacts, put them at exactly those paths. Otherwise, generate them by running the notebook.

### Dataset layout expected by the notebook

The notebook's default relative paths expect the datasets inside `model/`:

```text
model/
├── ecg-id-database-1.0.0/
│   ├── Person_01/
│   │   ├── rec_1.hea
│   │   ├── rec_1.dat
│   │   └── ...
│   ├── Person_02/
│   └── ...
├── archive/
│   └── dataset/
│       ├── FVC2000/
│       │   ├── DB1_B/   (101_1.tif … 110_8.tif)
│       │   ├── DB2_B/
│       │   ├── DB3_B/
│       │   └── DB4_B/
│       ├── FVC2002/
│       └── FVC2004/
└── improved_biometric_pipeline.ipynb
```

Get each dataset from its provider and follow its access, licensing, attribution and usage terms. Do not upload raw ECG or fingerprint data to this repository.

### Run the notebook

Start Jupyter from the `model` directory so the relative paths resolve:

```powershell
cd model
.\.venv\Scripts\Activate.ps1
jupyter lab
```

Open `improved_biometric_pipeline.ipynb`, check `ECG_ROOT`, `FP_ROOT` and `OUTPUT_DIR` in the configuration cell, then run the cells in order:

| Notebook section | Produces |
|---|---|
| Cell 2.5: ECG to image | `rec_*.png` next to each ECG record |
| Cell 4: user-level split | `output/split.json` |
| Cell 8: training loop | `output/model.pth` (best validation loss) |
| Cell 9: training curves | `output/training_curve.png` |
| Cell 11: enrollment | `output/gallery.npy`, `output/user_keys/*.key` |
| Cells 12–13: evaluation | EER/accuracy printout, `output/evaluation_results.png` |
| Cell 14: revocation demo | **Rotates the key of the first enrolled user** (see the warning below) |
| Last cell: probe list | The mapping saved in `UsersPaired.txt` |

> [!WARNING]
> The revocation demo (cell 14) rotates the first enrolled user's key **twice** and never re-enrolls that user. In the saved run this was **user 80**. After a full notebook run, that user's stored template no longer matches their key, so they will always get *Access denied*. Either skip cell 14, or re-run the enrollment cell (cell 11) afterwards so the gallery is rebuilt with the current keys.

> [!TIP]
> You don't need to retrain each time you start the app. Once the artifacts exist, keep them outside Git and reuse them.

---

## Run the application

Run the backend and the frontend in **separate terminals**.

### Terminal 1: Flask backend

```powershell
cd model
.\.venv\Scripts\Activate.ps1
python app.py
```

On a successful start you should see:

```text
Model loaded. Gallery has 15 enrolled users.
 * Running on http://127.0.0.1:5000
```

> [!NOTE]
> Run `python app.py` from inside `model/`. The backend uses relative paths such as `output\model.pth` and `uploads`.

### Terminal 2: Next.js frontend

```powershell
cd frontend
pnpm dev        # or: npm run dev
```

Open **http://localhost:3000**. It redirects to `/about`. Click **Get Started** to reach the login page.

### Production build (optional)

```powershell
cd frontend
pnpm build
pnpm start
```

The login page calls `http://localhost:5000/api/authenticate` directly, so this setup is for local use. A deployed frontend needs a configurable backend URL, restricted CORS and a hosted backend that can reach the model artifacts.

---

## Testing

The repository has **no automated test suite** yet. The steps below are manual and smoke tests that cover the full flow. Use only biometric data you are authorized to process.

### Test data: which files to use

`model/UsersPaired.txt` lists each enrolled user together with a **probe sample that was not used for enrollment**. For example:

| User ID | ECG files (from `model/ecg-id-database-1.0.0/`) | Fingerprint (from `model/archive/dataset/`) |
|---:|---|---|
| 3 | `Person_04/rec_2.hea` + `Person_04/rec_2.dat` | `FVC2000/DB1_B/104_4.tif` |
| 4 | `Person_05/rec_2.hea` + `Person_05/rec_2.dat` | `FVC2000/DB1_B/105_4.tif` |
| 13 | `Person_14/rec_3.hea` + `Person_14/rec_3.dat` | `FVC2000/DB2_B/104_4.tif` |
| 54 | `Person_55/rec_2.hea` + `Person_55/rec_2.dat` | `FVC2002/DB2_B/105_4.tif` |

> [!NOTE]
> `UsersPaired.txt` lists the ECG probe as `rec_N.png`, which is the rendered image the notebook used. For the app, upload the matching **`rec_N.hea` and `rec_N.dat`** from the same `Person_XX` folder. The backend renders the image itself.

The enrolled IDs in the saved run are **3, 4, 11, 13, 14, 17, 28, 31, 35, 54, 69, 75, 80, 81, 87**. If you regenerate the artifacts, the backend's `GET /` page shows the enrolled IDs for your gallery.

### Step 1: Environment checks

```powershell
cd model
.\.venv\Scripts\Activate.ps1
python -c "import torch, torchvision, flask, wfdb, cv2; print('torch', torch.__version__, '| torchvision', torchvision.__version__)"
python -c "import torch; print('CUDA available:', torch.cuda.is_available()); print(torch.cuda.get_device_name(0) if torch.cuda.is_available() else 'Using CPU')"
```

`python test_cuda.py` also works, but it throws an error on CPU-only machines because it always calls `get_device_name(0)`.

### Step 2: Backend smoke test

1. Start the backend (`python app.py`).
2. Check that the console prints `Model loaded. Gallery has N enrolled users.`
3. Open `http://127.0.0.1:5000/`. The page header lists the enrolled user IDs. (The form on this page is outdated, so use the Next.js UI or the API calls below to authenticate.)

### Step 3: End-to-end UI tests

With both servers running, open `http://localhost:3000/login`:

| # | Scenario | Input | Expected result |
|---|---|---|---|
| UI-1 | **Genuine user** | User ID `3` + `Person_04/rec_2.hea` + `rec_2.dat` + `FVC2000/DB1_B/104_4.tif` | Dashboard shows **Access Granted**, score ≥ threshold, positive green margin |
| UI-2 | **Impostor (wrong claimed ID)** | User ID `4` + the files of user 3 | **Access Denied**, score well below threshold, red negative margin |
| UI-3 | **Mixed modalities** | User ID `3` + user 3's ECG + user 4's fingerprint | Usually **Access Denied** (lower score than UI-1) |
| UI-4 | **Mismatched ECG pair** | `rec_2.hea` with `rec_3.dat` | Browser alert: "ECG file names must match!" (no request sent) |
| UI-5 | **Missing file** | Leave the fingerprint empty | Alert: "Please upload all three biometric files" |
| UI-6 | **Missing user ID** | Leave User ID empty | Alert: "Please enter your User ID" |
| UI-7 | **Unknown user** | User ID `999` + any valid files | Alert: "User 999 is not enrolled" |
| UI-8 | **Backend down** | Stop Flask, then submit | Alert: "Could not connect to the authentication server…" |
| UI-9 | **Theme toggle** | Click the sun/moon button | Light/dark theme switches across all pages |

> [!NOTE]
> The live decision uses `THRESHOLD = 0.92` from `app.py`, which is stricter than the notebook's evaluated threshold of 0.8653. A genuine probe scoring between 0.8653 and 0.92 is rejected at runtime even though the notebook would accept it. See [Known limitations](#known-limitations-and-issues).

### Step 4: API tests (without the frontend)

From PowerShell in the `model` directory (`curl.exe` ships with Windows 10 and later):

```powershell
# Genuine request: expect HTTP 200 and "verified": true
curl.exe -s -X POST http://127.0.0.1:5000/api/authenticate `
  -F "user_id=3" `
  -F "ecg_header=@ecg-id-database-1.0.0/Person_04/rec_2.hea" `
  -F "ecg_data=@ecg-id-database-1.0.0/Person_04/rec_2.dat" `
  -F "fingerprint=@archive/dataset/FVC2000/DB1_B/104_4.tif"

# Non-numeric user ID: expect 400 {"error": "Invalid user ID", "verified": false}
curl.exe -s -X POST http://127.0.0.1:5000/api/authenticate -F "user_id=abc"

# Not enrolled: expect 404 {"error": "User 999 is not enrolled", "verified": false}
curl.exe -s -X POST http://127.0.0.1:5000/api/authenticate -F "user_id=999"

# Missing files: expect 400 {"error": "Missing required biometric files", "verified": false}
curl.exe -s -X POST http://127.0.0.1:5000/api/authenticate -F "user_id=3"
```

Add `-w "\nHTTP %{http_code}\n"` to any command to print the status code. After each request, check that `model/uploads/` is empty again (temporary files are deleted).

### Step 5: Revocation test (notebook)

1. Run the notebook up to and including enrollment (cell 11).
2. Run cell 14. The first enrolled user's score should collapse (0.9759 → 0.0853 in the saved run).
3. Re-run cell 11 to re-enroll everyone with the current keys, and restart Flask so it reloads `gallery.npy`.
4. Repeat UI-1 for that user. They should be granted access again.

### Step 6: Reproduce the evaluation metrics

Run notebook cells 12, 13 and 15 after training and enrollment. Compare the EER, best accuracy, threshold and genuine/impostor means with the [recorded values](#dataset-construction-and-evaluation). Small differences are normal across GPUs and library versions, and because triplet sampling is random.

### Step 7: Frontend build check

```powershell
cd frontend
pnpm build
```

The build should complete. `next.config.mjs` sets `typescript.ignoreBuildErrors: true`, so run `npx tsc --noEmit` separately if you want strict type checking.

---

## API reference

Base URL (local development): `http://127.0.0.1:5000`

### `GET /`

Renders `templates/index.html`, a minimal HTML page that shows the list of enrolled user IDs. Its form is outdated (see [Known issues](#known-limitations-and-issues)).

### `POST /api/authenticate`

Verifies one multimodal probe against a claimed identity.

**Request:** `multipart/form-data`

| Field | Type | Required | Description |
|---|---|:---:|---|
| `user_id` | text | ✅ | Numeric ID of an enrolled user |
| `ecg_header` | file | ✅ | WFDB header (`.hea`) |
| `ecg_data` | file | ✅ | WFDB signal (`.dat`). Its filename must match the one referenced inside the `.hea`, which in practice means the same base name, e.g. `rec_2.hea` / `rec_2.dat` |
| `fingerprint` | file | ✅ | Fingerprint image (`.tif`, `.tiff`, `.png`, `.bmp`) |

**Success response:** `200 OK`

```json
{
  "user_id": 3,
  "score": 0.9412,
  "threshold": 0.92,
  "verified": true,
  "margin": 0.0212,
  "message": "Access granted — User 3"
}
```

These values only illustrate the shape of the response; they are not a measured result.

| Field | Description |
|---|---|
| `score` | Cosine similarity between the probe template and the enrolled template, in [−1, 1], rounded to 4 decimals |
| `threshold` | Decision threshold in effect (`THRESHOLD` in `app.py`) |
| `verified` | `true` when `score ≥ threshold` |
| `margin` | `score − threshold` |
| `message` | `"Access granted — User <id>"` or `"Access denied"` |

**Error responses**

| Status | Body | Cause |
|---|---|---|
| `400` | `{"error": "Invalid user ID", "verified": false}` | `user_id` is missing or not numeric |
| `404` | `{"error": "User <id> is not enrolled", "verified": false}` | ID not found in `gallery.npy` |
| `400` | `{"error": "Missing required biometric files", "verified": false}` | One or more files missing |
| `404` | `{"error": "No key found for this user", "verified": false}` | `user_keys/<id>.key` is missing |
| `500` | HTML error page | Unhandled processing error, e.g. an unreadable image or a corrupt WFDB record |

---

## Model artifacts and biometric data

These files are kept out of Git because they are model outputs or contain material derived from biometric data:

| Artifact | Contents | Sensitivity |
|---|---|---|
| `model.pth` | Trained network weights (~160 MB) | Model IP |
| `gallery.npy` | Pickled `dict[int → 128-d float32 template]` | Biometric-derived |
| `user_keys/*.key` | Plain-text integer seed per user | **Secret.** Together with the gallery, it re-links templates to users |
| `split.json` | Train/val/test identity IDs | Low |
| Raw `.hea` / `.dat` / fingerprint images | Source biometrics | **Highly sensitive** |
| `model/uploads/*` | Temporary request files | Deleted after each request |

This is a research prototype. The cleanup behaviour above is not a security or privacy certification.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `FileNotFoundError: output\model.pth` on startup | Artifacts not generated, or Flask started outside `model/` | Run the notebook or copy in the artifacts, then `cd model` before `python app.py` |
| Same error on macOS/Linux even though the files exist | Backslash paths in `app.py` | Change the paths to `os.path.join('output', 'model.pth')` and similar |
| `Missing key(s) in state_dict` / `size mismatch` | The model class differs from the one that was trained | Keep `app.py`'s model classes identical to the notebook's, including the unused `fusion_gate` |
| Genuine user always denied | Threshold 0.92 is stricter than 0.8653, **or** the key was rotated by the revocation demo | Align `THRESHOLD`, and/or re-enroll (cell 11) and restart Flask |
| `wfdb` error reading record | `.dat` filename doesn't match the one in the `.hea` | Upload the original, unrenamed pair from the same folder |
| `cv2.error ... !_src.empty()` (HTTP 500) | Fingerprint file couldn't be decoded | Use a valid `.tif`/`.png`/`.bmp` |
| Browser alert "Could not connect…" | Backend not running, wrong port, or blocked | Start Flask on port 5000 and check `http://127.0.0.1:5000/` |
| Slow first request / download on first start | EfficientNet-B0 weights being downloaded, or CPU inference | Wait for the one-time download. A GPU speeds up inference |
| `Activate.ps1 cannot be loaded` | PowerShell execution policy | `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` |
| Dashboard shows "Access Granted" for user 1 without a login | No `authResult` in `sessionStorage`, so placeholder values are shown | Log in through `/login` first (see Known issues) |

---

## Known limitations and issues

### Research and methodology

1. **Synthetic modality pairing.** ECG-ID and FVC subjects are paired in a fixed order to form synthetic identities. They aren't documented as samples from the same real people.
2. **Small evaluation.** One probe per test user (15 genuine / 210 impostor comparisons). The confidence intervals on EER and accuracy are wide.
3. **Threshold chosen on the test set.** The 0.8653 threshold was picked on the same scores it is reported on. There's no separate threshold-calibration set.
4. **Enrollment / probe overlap for small users.** If a user has fewer than 4 samples, the probe index falls back to the last file, which may also have been used during enrollment.
5. **Single ECG lead, image-based.** Only lead 0 is used, and it is rendered as a plot image instead of being modelled as a 1-D signal.

### Model and backend

6. **Threshold mismatch.** The notebook reports `0.8653`, while `app.py` uses `THRESHOLD = 0.92`. Align them before you compare live decisions with the notebook metrics.
7. **Fusion gate unused.** `fusion_gate` and `fused_w` are computed, but `fusion_fc` receives the plain concatenation. The model that actually runs is concatenation followed by an MLP.
8. **Outdated Flask template.** `templates/index.html` posts to `/verify` with fields `hea_file` / `dat_file` / `fp_file` and reads `data.authenticated`. Those match an older API; the current endpoint is `/api/authenticate` with `ecg_header` / `ecg_data` / `fingerprint`, and it returns `verified`. Use the Next.js UI or the API.
9. **Revocation demo leaves one user broken.** Notebook cell 14 rotates the first enrolled user's key (user 80 in the saved run) without re-enrolling them.
10. **Artifacts are required at import time.** The weights and gallery load when the module is imported. Without them, the server won't start.
11. **Windows-only relative paths.** `output\model.pth` and the other artifact paths break on POSIX systems.
12. **Development server settings.** `debug=True`, CORS open to every origin, no rate limiting, no authentication on the API, no upload size limit.
13. **Concurrency and uploads.** Files are saved under their original names in a shared `uploads/` folder, so two simultaneous requests with the same filenames can overwrite each other. Unreadable inputs return a 500 error instead of a JSON error.
14. **`torch.load` without `weights_only=True`.** Only load weights from a trusted source.

### Security and privacy model

15. **Small key space.** The seeds are 6-digit integers (900,000 possibilities) stored as plain text next to the gallery. If the gallery and keys are stolen together, the protection the projection provides is largely lost.
16. **Non-invertibility is not formally proven.** With a known key, an attacker can estimate a least-squares pre-image of the embedding. Revocability, non-invertibility and unlinkability are design goals of this prototype, not guarantees.
17. **No liveness / presentation-attack detection.** Uploaded files are trusted as live captures.

### Frontend

18. **Hard-coded backend URL.** `http://localhost:5000/api/authenticate` is fixed in `login/page.tsx`.
19. **Not a real session.** The result is passed through `sessionStorage`. Anyone can open `/dashboard`, which shows placeholder "Access Granted" values when no result is stored. No route is protected.
20. **About page figures don't match the notebook.** It shows "90 Users Tested", a "70/30" split, "1,800 ECG Records" / "720 Fingerprints" and "FVC2002" only, and lists TensorFlow and SciPy in the tech stack. The notebook uses a 62/13/15 split, 15 test users and FVC2000/2002/2004, and the project doesn't use TensorFlow or SciPy. It also calls the projection a "one-way cryptographic transformation", which overstates it.
21. **Build hygiene.** `ignoreBuildErrors: true` hides TypeScript errors. The `lint` script expects ESLint, but ESLint isn't a dependency. Both `pnpm-lock.yaml` and `package-lock.json` are committed, and `styles/globals.css` is unused.

---

## Future scope

### Research and model

- **Real paired cohort.** Collect or obtain a dataset where ECG and fingerprints come from the same individuals, to measure true multimodal performance.
- **Larger, statistically sound evaluation.** Multiple probes per user, k-fold identity cross-validation, threshold calibration on held-out validation identities, and confidence intervals for EER, FAR and FRR (e.g. FRR at FAR = 0.1% / 0.01%).
- **Fix or remove the fusion gate.** Either feed `fused_w` into `fusion_fc` and retrain, or replace it with real cross-modal attention / transformer fusion, and run ablations (ECG-only, FP-only, fused).
- **Native 1-D ECG modelling.** Replace plot images with 1-D CNNs or Transformers on the filtered signal. Add R-peak segmentation, heartbeat averaging and multi-lead support.
- **Better metric learning.** Batch-hard / semi-hard triplet mining, ArcFace or SupCon losses, and larger embedding studies.
- **Robustness to missing modalities.** Degrade gracefully, for example to single-modality matching with a stricter threshold, when one input is unavailable or of poor quality.
- **Quality assessment.** NFIQ-style fingerprint quality scoring and ECG signal-quality indices, to reject poor captures before matching.
- **Liveness and presentation-attack detection.** Anti-spoofing for fingerprints, and ECG liveness from real-time capture.
- **Model compression.** Quantization, pruning or distillation and ONNX/TensorRT export for edge devices and wearables.

### Security and privacy

- **Stronger cancelable transforms.** BioHashing, IoM hashing, or random projection combined with a secret application-specific key, plus formal irreversibility and unlinkability analysis (e.g. ISO/IEC 24745 metrics).
- **Key management.** High-entropy keys kept in a KMS/HSM or on a user-held token, never stored alongside the gallery.
- **Cryptographic matching.** Homomorphic encryption or secure multi-party computation for matching on encrypted templates.
- **Federated learning.** Train on decentralized biometric data without centralizing raw signals.
- **Compliance.** Audit logs, consent management, data-retention policies and GDPR/DPDP-aligned processing.

### Application and platform

- **Enrollment and revocation endpoints.** `POST /api/enroll`, `POST /api/revoke` and an admin dashboard for managing users, keys and thresholds, instead of running notebook cells.
- **Real authentication sessions.** Issue signed JWT or session cookies after verification, protect `/dashboard` server-side, and add logout and session expiry.
- **Configuration.** `NEXT_PUBLIC_API_URL` on the frontend; environment-driven `THRESHOLD`, artifact paths, CORS origins and debug mode on the backend; cross-platform `os.path.join` paths.
- **Production hardening.** Gunicorn/Waitress behind a reverse proxy, HTTPS, upload size and type limits, per-request temp directories (`tempfile.mkdtemp`), structured JSON errors, rate limiting and request logging.
- **Live capture.** Integrate ECG hardware (e.g. AD8232, Kardia or wearable SDKs) and fingerprint scanners for real-time acquisition instead of file uploads.
- **Database storage.** Keep templates in a database such as PostgreSQL with pgvector, with encryption at rest, and add 1:N identification as well as 1:1 verification.
- **Containerization and CI/CD.** Dockerfiles for both services, `docker compose up` for local runs, GitHub Actions for lint, type-check, tests and build, and a model-artifact registry.
- **Automated tests.** pytest for preprocessing, projection and API contracts, using small synthetic fixtures; Playwright end-to-end tests for login → dashboard.
- **Mobile and wearable clients.** React Native, or a smartwatch ECG integration, for continuous or passive authentication.
- **Accurate About page.** Drive the landing-page metrics from the notebook's exported results so the UI always matches the evaluated model.

---

## Dataset references

- **ECG-ID Database, PhysioNet:** https://physionet.org/content/ecgiddb/1.0.0/. Cite the dataset and its original contributor as PhysioNet instructs. The dataset page describes 310 ECG recordings from 90 volunteers.
- **FVC fingerprint datasets:** FVC2000, FVC2002 and FVC2004. For access and citation details, see the IAPR TC4 fingerprint-dataset index and the providers' pages: https://iapr-tc4.org/fingerprint-datasets/. Access and redistribution terms differ by dataset, so follow each provider's terms.

---

## License

No license has been chosen for this project's code yet. Add a `LICENSE` file once you pick one for your own code. A license for this repository does not override the original dataset providers' terms.

# Baseline Model Plan

- Labels: 7 emotions (confirm final list)
- Input: grayscale 48x48x1

Architecture (baseline CNN):
- Conv(32, 3x3) -> ReLU -> BN -> MaxPool
- Conv(64, 3x3) -> ReLU -> BN -> MaxPool
- Conv(128, 3x3) -> ReLU -> BN -> MaxPool
- Flatten -> Dense(128) -> ReLU -> Dropout(0.5)
- Dense(num_classes) -> Softmax

Training:
- Loss: categorical cross-entropy (or sparse)
- Optimizer: Adam (lr=1e-3)
- Batch size: 64
- Epochs (first run): 15-25

Evaluation:
- Overall accuracy, per-class precision/recall/F1, confusion matrix

Sanity check run:
- 200 images subset, verify shapes and loss decreases

Artifacts and logging:
- Save models to `ml/outputs/models/`
- Save metrics to `ml/outputs/metrics/`
- File naming: `model_baseline_{timestamp}.keras` and `metrics_baseline_{timestamp}.json`

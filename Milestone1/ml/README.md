# ML Data Structure

Place raw dataset images here:

ml/
  data/
    raw/
      angry/  *.jpg|png
      disgust/
      fear/
      happy/
      sad/
      surprise/
      neutral/

Run preprocessing:

1) Create and activate your Python env, then install requirements from project root:
   pip install -r requirements.txt

2) Execute:
   python ml/preprocess.py

Processed output will be written to `ml/data/processed/{train,val,test}/{class}/`. Augmentations apply to train only.

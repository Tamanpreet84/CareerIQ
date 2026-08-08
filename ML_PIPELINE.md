# CareerIQ — Machine Learning & Data Science Pipeline

CareerIQ features an in-memory Data Science and Machine Learning engine (`backend/ml/`):

---

## 1. NLP Resume Parser (`backend/ml/resume_parser.py`)
- **Text Extraction**: PyPDF2 and python-docx document parsers.
- **Regex & Entity Recognition**: Extracts email, phone numbers, education lines, and matches technical keywords against the skill taxonomy.

## 2. ATS Scoring & Bullet Enhancer (`backend/ml/ats_analyzer.py`)
- **ATS Score Formula**: Evaluates target role skill overlap percentage, text length, and section header formatting.
- **Measurable Achievement Analysis**: Identifies metrics (percentages, dollar values, multipliers) in bullet points.
- **AI Bullet Point Enhancer**: Converts weak passive bullet statements into quantified, high-impact statements starting with strong action verbs.

## 3. Cosine Role Matching Engine (`backend/ml/recommendation_engine.py`)
- **Vector Space Matching**: Computes Cosine Similarity between candidate verified skill set and target role skill requirements.
$$\text{Similarity} = \frac{|\vec{A} \cap \vec{B}|}{\sqrt{|\vec{A}| \cdot |\vec{B}|}}$$
- **Skill Gap Classification**: Categorizes missing skills into **Critical**, **Important**, and **Optional** gaps.

## 4. ML Salary Regression Estimator (`backend/ml/salary_predictor.py`)
- **Ridge Regression Model**: Trained on experience years, role category tiers, location index multipliers, total skills count, and high-demand skill bonuses.
- **Statistical Estimates Disclaimer**: Formatted outputs clearly labeled as statistical predictions based on aggregate market dataset regression modeling.

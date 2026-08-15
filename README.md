# RLHF Preference Labeling & Data Export Tool

A production-grade, full-stack web application designed for collecting human preference annotations on Large Language Model (LLM) responses—a foundational component of **Reinforcement Learning from Human Feedback (RLHF)** to train Reward Models.

---

## 🌟 Overview & Features

- **Pairwise Annotation UI**: Side-by-side prompt-response comparison (Response A vs Response B) built with React and modern glassmorphic dark-mode styling.
- **Keyboard Shortcuts**: Fast-paced labeling with `A` (Response A), `B` (Response B), `T` (Tie), and `S` (Skip).
- **Inter-Rater Agreement & Analytics**: Real-time analytics tracking label distributions (A, B, tie, skip) and calculating majority agreement rate metrics across multiple annotators.
- **JSONL Dataset Export**: Standardized streaming dataset export (`GET /api/export`) adhering strictly to the `(prompt, chosen, rejected)` schema for downstream Reward Model training pipelines.
- **Category Filtering**: Export data filtered by prompt category (`factual_qa`, `creative_writing`, `code_generation`, `summarization`, `reasoning`).
- **Downstream Consumer Validator**: Included Python validation script (`downstream/validate_data.py`) to verify exported dataset integrity.
- **Docker Compose Setup**: One-command initialization with container healthchecks, PostgreSQL database, and automatic data seeding (50+ prompt-response pairs).

---

## 🏗 System Architecture

```
                                  +-----------------------+
                                  |    Human Annotator    |
                                  +-----------+-----------+
                                              |
                                      Uses Browser / UI
                                              v
                                  +-----------------------+
                                  |   React Single Page   |
                                  |   Application (SPA)   |
                                  +-----------+-----------+
                                              |
                                    REST API Requests
                                              v
                                  +-----------------------+
                                  |   Express.js Server   |
                                  |  (Node.js API Backend)|
                                  +-----+-----------+-----+
                                        |           |
                        Queries / Writes|           |JSONL Data Export
                                        v           v
                          +-----------------+   +-------------------+
                          | PostgreSQL DB   |   |   labels.jsonl    |
                          | (labels table)  |   +---------+---------+
                          +-----------------+             |
                                                          | Consumed by
                                                          v
                                                +-------------------+
                                                | Downstream        |
                                                | Training Stub     |
                                                | (validate_data.py)|
                                                +-------------------+
```

---

## 🚀 Quick Start with Docker Compose

Ensure Docker and Docker Compose are installed on your machine.

1. **Clone the Repository & Environment Setup**:
   ```bash
   cp .env.example .env
   ```

2. **Start All Services**:
   ```bash
   docker-compose up --build
   ```

3. **Access the Application**:
   - Web Application UI: `http://localhost:8000`
   - API Health Check: `http://localhost:8000/health`

---

## 📡 REST API Specifications

### 1. `GET /api/pairs/next`
Fetches the next unlabeled prompt-response pair for the specified annotator.
- **Query Params**: `annotator_id` (e.g. `?annotator_id=annotator_1`)
- **Response (200 OK)**:
  ```json
  {
    "id": 1,
    "prompt": "What is the capital of France?",
    "response_a": "The capital of France is Paris.",
    "response_b": "Paris is France's capital city.",
    "category": "factual_qa"
  }
  ```
- **Response (404 Not Found)**: Returned when no unlabeled pairs remain for that user.

### 2. `POST /api/labels`
Submits an annotator's preference label.
- **Request Body**:
  ```json
  {
    "pair_id": 1,
    "annotator_id": "annotator_1",
    "chosen": "A"
  }
  ```
- **Response (201 Created)**: `{"message": "Label recorded successfully"}`

### 3. `GET /api/export`
Exports labeled preference dataset in `.jsonl` format.
- **Query Params**: `category` (optional, e.g. `?category=code_generation`)
- **Headers**:
  - `Content-Type: application/x-jsonlines`
  - `Content-Disposition: attachment; filename="labels.jsonl"`
- **Line Contract**:
  ```json
  {"prompt": "...", "chosen": "...", "rejected": "...", "metadata": {"category": "...", "annotator_id": "..."}}
  ```

### 4. `GET /api/analytics`
Computes summary statistics and inter-rater agreement.
- **Response (200 OK)**:
  ```json
  {
    "total_labels": 50,
    "label_distribution": {
      "A": 25,
      "B": 15,
      "tie": 8,
      "skip": 2
    },
    "agreement_rate": 1.0
  }
  ```

---

## 🧪 Downstream Validation

Validate exported JSONL datasets using the provided Python script:

```bash
# Export labels.jsonl from API or browser
curl -o labels.jsonl http://localhost:8000/api/export

# Run downstream validation script
python downstream/validate_data.py labels.jsonl
```

---

## 🛠 Tech Stack

- **Backend**: Node.js, Express.js, PostgreSQL (`pg` pool)
- **Frontend**: React, Vite, Vanilla CSS (Glassmorphism & Dark Mode theme)
- **Containerization**: Docker, Docker Compose
- **Validation**: Python 3

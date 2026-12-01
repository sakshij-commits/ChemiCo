# ChemiCo

## Chemical Batch Production & Inventory Management System

ChemiCo is a mini manufacturing ERP system designed for managing chemical production workflows, raw-material inventory, production batches, quality control, finished-product inventory, and batch traceability.

The system models a simplified manufacturing workflow:

Raw Materials → Recipe → Production Batch → Material Consumption → Quality Control → Finished Product Inventory

## Features

### Raw Material Management
- Add and manage raw materials
- Track current stock
- Configure minimum stock levels
- Record inventory transactions
- Detect low-stock materials

### Product Management
- Maintain finished-product master data
- Track finished-product inventory
- Record finished-product inventory transactions

### Recipe Management
- Create product recipes
- Define recipe versions
- Define raw materials and required quantities
- Validate product and raw-material relationships

### Production Batch Management
- Create production batches
- Automatically calculate required raw-material quantities
- Validate raw-material availability
- Consume raw materials when production starts
- Track batch status
- Record planned and produced quantities

### Quality Control
- Record QC tests for production batches
- Store measured values and specifications
- Support PASS / FAIL results
- Prevent finished products from entering inventory before QC approval

### Batch Traceability
A completed batch can be traced back through:

Batch → Product → Recipe → Raw Materials → Consumption → QC Result

### Dashboard
The dashboard provides:
- Total raw materials
- Low-stock materials
- Total products
- Total production batches
- Production status
- QC-pending batches
- QC-failed batches
- Finished-product inventory

## Technology Stack

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- MySQL
- PyMySQL

### Frontend
- HTML
- CSS
- JavaScript

### Development Tools
- Git
- GitHub
- VS Code
- MySQL

## Project Structure

```text
ChemiCo/
│
├── app/
│   ├── core/
│   ├── database/
│   ├── models/
│   ├── routes/
│   ├── schemas/
│   ├── services/
│   └── main.py
│
├── frontend/
│   ├── index.html
│   ├── inventory.html
│   ├── inventory.js
│   ├── products.html
│   ├── products.js
│   ├── batches.html
│   ├── batches.js
│   ├── app.js
│   └── style.css
│
├── .env
├── .gitignore
├── requirements.txt
└── README.md
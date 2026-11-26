# Calculator Web Application

A clean, modern, dark-themed Calculator Web Application built from scratch using **HTML5**, **CSS3**, and **Vanilla JavaScript**. No frameworks, build tools, or backend services are required.

This project is designed as a lightweight static web application ready for DevOps deployment on an AWS EC2 Ubuntu server with Nginx.

## Features

- **Basic Arithmetic**: Addition (`+`), subtraction (`−`), multiplication (`×`), and division (`÷`)
- **Percentage (`%`)**: Converts the current value to a percentage (`value / 100`)
- **Decimal Support**: Handles decimal numbers while preventing duplicate decimal points
- **Clear & Delete**:
  - `AC` resets the calculator
  - `DEL` removes the last entered digit
- **Error Handling**: Gracefully handles division by zero (`Cannot divide by 0`) and out-of-range values
- **Keyboard Support**:
  - `0`–`9`, `.` — Enter numbers and decimals
  - `+`, `-`, `*`, `/` — Select arithmetic operators
  - `%` — Calculate percentage
  - `Enter` or `=` — Evaluate expression
  - `Backspace` — Delete last digit (`DEL`)
  - `Escape` or `Delete` — Clear all (`AC`)
- **Responsive Dark UI**: Adapts smoothly across desktop, tablet, and mobile screens

## Project Structure

```text
aws-calculator/
├── index.html   # Application markup and semantic keypad layout
├── style.css    # Dark theme, responsive grid, and button animations
├── script.js    # Calculator state, arithmetic logic, and keyboard support
└── README.md    # Documentation and deployment instructions
```

## Running Locally

Because this is a pure static site with relative file paths, you can run it in either of two ways:

### Option 1: Open Directly in Browser

Double-click `index.html` or open it directly in Chrome, Firefox, or Safari.

### Option 2: Serve with a Local HTTP Server

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

---

## Deploying to AWS EC2 (Ubuntu + Nginx)

Follow these steps when you are ready to deploy the project to an AWS EC2 instance:

### 1. Push Code to GitHub

```bash
git init
git add index.html style.css script.js README.md
git commit -m "Initial commit: static calculator web app"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### 2. Launch and Connect to an AWS EC2 Ubuntu Instance

1. Launch an **Ubuntu Server** EC2 instance in AWS.
2. In the Security Group inbound rules, allow:
   - **SSH (port 22)** from your IP
   - **HTTP (port 80)** from `0.0.0.0/0`
3. Connect via SSH:

```bash
ssh -i /path/to/your-key.pem ubuntu@<EC2-PUBLIC-IP>
```

### 3. Install Nginx on Ubuntu

```bash
sudo apt update
sudo apt install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

### 4. Deploy the Calculator Files

Clone your repository and copy the static files into Nginx's default web root (`/var/www/html`):

```bash
git clone https://github.com/<your-username>/<your-repo>.git
sudo rm -rf /var/www/html/*
sudo cp -r <your-repo>/* /var/www/html/
```

### 5. Verify Deployment

Open `http://<EC2-PUBLIC-IP>` in your browser. You should see the Calculator Web Application live.

# ❄️ BlanketRun — Winter Relief Network

**A smart winter donation coordination platform powered by AWS.**

BlanketRun connects donors, shelters, and volunteers through a centralized platform that helps coordinate winter essentials such as blankets, jackets, and winter kits.

## 🌍 Problem

During winter, donated essentials often remain poorly coordinated. Shelters may struggle to communicate their requirements, while available donations are difficult to track and distribute efficiently.

## 💡 Our Solution

BlanketRun provides a simple platform to:

- Track available winter donations.
- Submit shelter requirements.
- Reserve available inventory for shelter requests.
- Track deliveries from reservation to completion.
- Monitor donation and delivery activity through a dashboard.

## ✨ Key Features

- **Donation Inventory:** Track donated items and available quantities.
- **Shelter Requests:** Create and manage requests for winter essentials.
- **Smart Reservation:** Reserve inventory against shelter requirements.
- **Delivery Tracking:** Update reservations when deliveries are completed.
- **Impact Dashboard:** View donation totals, available stock, open requests, and completed deliveries.

## ☁️ AWS Architecture

BlanketRun uses the following AWS services:

| AWS Service | Purpose |
|---|---|
| Amazon S3 | Static website hosting |
| AWS Lambda | Serverless backend API |
| Amazon DynamoDB | Persistent storage for donations, requests, and deliveries |
| Amazon CloudWatch | Lambda logs and monitoring |

### Architecture Flow

1. Users access the BlanketRun frontend hosted on Amazon S3.
2. The frontend communicates with the AWS Lambda Function URL.
3. Lambda processes requests and interacts with DynamoDB.
4. DynamoDB stores donation inventory, shelter requests, and delivery records.
5. Updated information is displayed on the dashboard.

## 🛡️ Technical Highlight

The reservation workflow uses DynamoDB transactional writes and conditional updates to help prevent inventory from being allocated beyond its available quantity.

This helps maintain consistent inventory during reservation operations.

## 🧰 Technology Stack

- HTML
- CSS
- JavaScript
- Python
- AWS Lambda
- Amazon DynamoDB
- Amazon S3
- Boto3

## 🚀 Live Demo

**[Open BlanketRun — Live Application](http://blanketrun-winter-relief-2026.s3-website-ap-southeast-2.amazonaws.com/)**

## 📸 Screenshots

### BlanketRun — Dashboard

![BlanketRun Dashboard](Home_Page.png)

## 🎯 Hackathon

Built for **Winter Hacks 2026 — Bharat Builds Tour**, in collaboration with AWS.

## 🔮 Future Improvements

- Volunteer authentication and role-based access.
- Location-based donation and shelter matching.
- Pickup scheduling and route optimization.
- Notifications for new shelter requirements.
- Advanced analytics for relief coordination.

## 👨‍💻 Author

**Smit Amar Gajbhiye**

Computer Engineering Student

GitHub: [@SmitGajbhiye-dev](https://github.com/SmitGajbhiye-dev)

---

*Built with the goal of making winter relief coordination more transparent, organized, and efficient.*

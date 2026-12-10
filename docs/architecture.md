# System Architecture — Thulir (AgriScan AI)

## Overview
Thulir (AgriScan AI) is an agricultural technology application built to provide Indian farmers, agricultural extension workers, and agronomy students with accessible, rapid, and evidence-grounded plant health screening.

## System Topology

```
+-------------------------------------------------------------+
|              React 19 + TypeScript + Vite                   |
|  - Tailwind CSS Modern Agricultural SaaS Design System      |
|  - Bilingual (English / தமிழ்) Context Engine                |
|  - Drag & Drop Leaf Photography Workspace                   |
|  - Structured Diagnostic Report & Conversational Assistant   |
+-------------------------------------------------------------+
                              |
                     REST API / JSON
                              v
+-------------------------------------------------------------+
|               FastAPI Python 3.14 Backend                   |
|  - CORS & Multipart Upload Validations                      |
|  - JWT Authentication & Bcrypt Password Hashing              |
|  - SQLite / PostgreSQL Data Layer (SQLAlchemy 2.0)          |
+-------------------------------------------------------------+
          |                                       |
          v                                       v
+------------------------+             +----------------------+
| Plant Vision Engine    |             | Verified Knowledge   |
| - MobileNetV3 ONNX/PT  |             | - ICAR Guidelines    |
|   (when weights exist) |             | - TNAU Agritech      |
| - OpenCV HSV & lesion  |             | - CPRI / CICR data   |
|   screening fallback   |             | - Bilingual Advisory |
| - Out-of-bounds filter |             +----------------------+
+------------------------+
```

## Security & Agronomic Safety Measures
1. **Never Prescribe Without Label Corroboration**: All pesticide and biological guidance refers directly to official TNAU or ICAR extension recommendations.
2. **Conservative Diagnostics**: Any score below 60% confidence is categorized as "Inconclusive result" with follow-up inspection suggestions.
3. **Botanical Foliage Pre-Check**: Non-plant images (faces, vehicles, monochrome backgrounds) are rejected before disease inference.
4. **Data Isolation**: User diagnosis records are private and authenticated through encrypted tokens.

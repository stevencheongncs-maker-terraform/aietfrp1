# ScriptGenius Pro Deployment

Professional AI Video Script Generator optimized for **Apache Tomcat** (XAMPP).

## Automatic Deployment (Windows)

1.  Open the project folder in File Explorer.
2.  Double-click **`deploy.bat`**.
3.  The script will automatically:
    -   Run `mvn package` to build the WAR.
    -   Copy `scriptgenius.war` to `C:\xampp\tomcat\webapps\`.

## Manual Deployment

If you prefer manual steps:

```bash
# 1. Build
mvn clean package

# 2. Deploy
cp target/scriptgenius.war C:/xampp/tomcat/webapps/
```

## Accessing the App

1.  Start **Tomcat** in the **XAMPP Control Panel**.
2.  Navigate to [http://localhost:8080/scriptgenius/](http://localhost:8080/scriptgenius/)

---
**Note:** Ensure Maven is installed and available in your system's `PATH`.
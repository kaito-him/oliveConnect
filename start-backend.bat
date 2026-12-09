@echo off
set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-21.0.3.9-hotspot
set PATH=%JAVA_HOME%\bin;%PATH%
"%JAVA_HOME%\bin\java.exe" -jar "c:\projetConception\backend\target\oliveconnect-backend-0.0.1-SNAPSHOT.jar" > c:\projetConception\backend-run.log 2>&1

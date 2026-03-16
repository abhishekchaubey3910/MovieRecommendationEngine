# Movie Recommendation System

A self-contained Java web application that recommends movies using a very simple interface:

- choose one `genre`
- choose one `industry`
- view the recommended movies instantly

## Features

- Simple two-section UI
- Genre-based movie recommendations
- Industry filter with:
  - Indian
  - Hollywood
  - World Cinema
- Indian catalog includes Malayalam, Hindi, Tamil, Telugu, Bengali, Assamese, and Kannada movies
- Bright pink-themed responsive frontend
- Java backend API serving recommendations to the browser

## Tech Stack

- Java 24
- JDK built-in `HttpServer`
- HTML
- CSS
- JavaScript

## Project Structure

- `src/` Java source code
- `web/` static frontend assets
- compiled classes are generated into a temporary folder when you run the app

## How It Works

1. The browser loads the frontend from the `web/` folder.
2. Java starts a local server on `localhost`.
3. The frontend asks the backend for available genres using `/api/genres`.
4. When you select a genre or industry, the frontend calls `/api/recommendations`.
5. The Java backend filters the in-memory movie dataset and ranks the best matches.
6. The results are shown instantly in the browser.

## Run

Open Command Prompt or PowerShell in the project root.

### Command Prompt

```cmd
run.bat
```

### PowerShell

```powershell
.\run.ps1
```

Then open:

[http://localhost:8080](http://localhost:8080)

## If Port 8080 Is Busy

Run on another port:

```cmd
run.bat 8081
```

or

```powershell
.\run.ps1 8081
```

Then open:

[http://localhost:8081](http://localhost:8081)

## Manual Compile And Run

```powershell
$buildDir = Join-Path $env:TEMP "imdb-java-build"
New-Item -ItemType Directory -Force $buildDir | Out-Null
javac -d $buildDir (Get-ChildItem -Path src -Recurse -Filter *.java | ForEach-Object { $_.FullName })
java -cp $buildDir imdb.app.ImdbMovieApp
```


### What Railway Uses

- `Dockerfile` builds the Java app inside the container
- `.dockerignore` keeps unnecessary files out of the build context
- `ImdbMovieApp.java` reads Railway's `PORT` environment variable automatically

### Notes

- No Maven or Gradle setup is required for Railway because Docker handles the build.
- You do not need to set the port manually on Railway.
- If you update the code later, push to GitHub again and Railway can redeploy the latest commit.

## To Stop The App

Go back to the terminal where it is running and press `Ctrl + C`.

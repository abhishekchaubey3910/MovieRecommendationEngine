# Movie Recommendation System

A Spring Boot web application that recommends movies using a simple interface:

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
- World Cinema includes Korean, Japanese, French, Spanish, Latin American, German, Italian, Scandinavian, Iranian, Chinese, Thai, Turkish, and Brazilian films
- TMDB API integration for live movie data
- Bright pink-themed responsive frontend
- Spring Boot REST API backend

## Tech Stack

- Java 21
- Spring Boot 3.4
- Maven
- TMDB API
- HTML / CSS / JavaScript

## Project Structure

- `src/main/java/` — Java source code (Spring Boot)
- `src/main/resources/static/` — frontend assets (HTML, CSS, JS)
- `src/main/resources/application.properties` — configuration
- `pom.xml` — Maven build file

## How It Works

1. The browser loads the frontend from Spring Boot's static resources.
2. Spring Boot starts an embedded Tomcat server.
3. The frontend asks the backend for available genres using `/api/genres`.
4. When you select a genre or industry, the frontend calls `/api/recommendations`.
5. The backend filters the movie dataset (fallback + TMDB) and ranks the best matches.
6. The results are shown instantly in the browser.

## Run

### Prerequisites

- Java 21+ installed
- Maven installed (or use the Maven wrapper)

### Command Prompt

```cmd
run.bat
```

### PowerShell

```powershell
.\run.ps1
```

### Maven Directly

```bash
mvn spring-boot:run
```

Then open: [http://localhost:8080](http://localhost:8080)

## TMDB API

The app uses [The Movie Database (TMDB)](https://www.themoviedb.org/) API to fetch additional movies. Set your API key:

```bash
set TMDB_API_KEY=your_api_key_here
```

Or edit `src/main/resources/application.properties`.

## Docker

```bash
docker build -t movie-app .
docker run -p 8080:8080 -e TMDB_API_KEY=your_key movie-app
```

## To Stop The App

Go back to the terminal where it is running and press `Ctrl + C`.

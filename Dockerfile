FROM eclipse-temurin:24-jdk

WORKDIR /app

COPY src/ src/
COPY web/ web/

RUN find src -name "*.java" > sources.txt && \
    mkdir -p out && \
    javac -d out @sources.txt

EXPOSE 8080

CMD ["sh", "-c", "java -cp out imdb.app.ImdbMovieApp ${PORT:-8080}"]

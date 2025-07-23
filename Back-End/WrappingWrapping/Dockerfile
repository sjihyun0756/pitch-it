FROM openjdk:21-oracle

ARG JAR_FILE=build/libs/*.jar
COPY build/libs/myapp-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app.jar"]
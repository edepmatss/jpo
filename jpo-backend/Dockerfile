# Étape 1 : Compilation du JAR Spring Boot avec Java 21
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app

# Copier le wrapper Maven et le pom.xml en premier (cache Docker)
COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN chmod +x mvnw && ./mvnw dependency:go-offline -B

# Copier le code source et compiler le JAR exécutable
COPY src src
RUN ./mvnw package -DskipTests -B

# Étape 2 : Image d'exécution légère (JRE 21 uniquement)
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

# Limite mémoire et GC léger adaptés au plan gratuit Render (512 Mo RAM / 0.1 CPU)
ENTRYPOINT ["java", "-Xmx256m", "-Xms128m", "-XX:+UseSerialGC", "-jar", "app.jar"]

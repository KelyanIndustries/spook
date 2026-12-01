# Photon geocoder (ADR-0018). There is no official image, so this one runs
# the release jar on Java 21.
FROM eclipse-temurin:21-jre

# curl for the healthcheck, zstd to unpack the GraphHopper dumps.
RUN apt-get update \
  && apt-get install -y --no-install-recommends curl zstd \
  && rm -rf /var/lib/apt/lists/*

ARG PHOTON_VERSION=1.3.0
ADD https://github.com/komoot/photon/releases/download/${PHOTON_VERSION}/photon-${PHOTON_VERSION}.jar /opt/photon/photon.jar

# The index goes in /data/photon_data.
WORKDIR /data

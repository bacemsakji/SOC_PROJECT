FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY proto ./proto
RUN python -m grpc_tools.protoc -I./proto --python_out=. --grpc_python_out=. ./proto/telemetry.proto
COPY app ./app
COPY iot_simulator.py .
EXPOSE 50051 8084
CMD ["python", "app/server.py"]

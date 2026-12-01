#!/bin/bash

set -e

PROJECT_DIR=$(pwd)
BUILD_DIR="./build/coupons_event_publisher"

rm -rf "${BUILD_DIR}"
mkdir -p "${BUILD_DIR}"
cp ./lambda/coupons_event_publisher/index.js \
  ./lambda/coupons_event_publisher/package.json \
  ./lambda/coupons_event_publisher/package-lock.json \
  "${BUILD_DIR}/"

cd "${BUILD_DIR}"
npm install --omit=dev
rm -f "${PROJECT_DIR}/coupons_event_publisher.zip"
zip -rq "${PROJECT_DIR}/coupons_event_publisher.zip" .
cd "${PROJECT_DIR}"

awslocal lambda update-function-code \
  --function-name "coupons_event_publisher" \
  --zip-file fileb://coupons_event_publisher.zip
awslocal lambda wait function-updated-v2 --function-name "coupons_event_publisher"

awslocal lambda update-function-configuration \
  --function-name "coupons_event_publisher" \
  --role "arn:aws:iam::000000000000:role/coupons_production_role" \
  --timeout 10 \
  --environment "Variables={STREAM_NAME=coupons,KINESIS_ENDPOINT=http://localhost.localstack.cloud:4566}"
awslocal lambda wait function-updated-v2 --function-name "coupons_event_publisher"

echo "coupons_event_publisher updated successfully"

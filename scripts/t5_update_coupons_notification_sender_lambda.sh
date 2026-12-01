#!/bin/bash

set -e

PROJECT_DIR=$(pwd)
BUILD_DIR="./build/coupons_notification_sender"

rm -rf "${BUILD_DIR}"
mkdir -p "${BUILD_DIR}"
cp ./lambda/coupons_notification_sender/index.js \
  ./lambda/coupons_notification_sender/package.json \
  ./lambda/coupons_notification_sender/package-lock.json \
  "${BUILD_DIR}/"

cd "${BUILD_DIR}"
npm install --omit=dev
rm -f "${PROJECT_DIR}/coupons_notification_sender.zip"
zip -rq "${PROJECT_DIR}/coupons_notification_sender.zip" .
cd "${PROJECT_DIR}"

awslocal lambda update-function-code \
  --function-name "coupons_notification_sender" \
  --zip-file fileb://coupons_notification_sender.zip
awslocal lambda wait function-updated-v2 --function-name "coupons_notification_sender"

awslocal lambda update-function-configuration \
  --function-name "coupons_notification_sender" \
  --role "arn:aws:iam::000000000000:role/coupons_production_role" \
  --timeout 10 \
  --environment "Variables={TOPIC_ARN=arn:aws:sns:us-east-1:000000000000:coupons,SNS_ENDPOINT=http://localhost.localstack.cloud:4566}"
awslocal lambda wait function-updated-v2 --function-name "coupons_notification_sender"

echo "coupons_notification_sender updated successfully"

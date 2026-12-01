#!/bin/bash

set -e

TOPIC_ARN=$(awslocal sns create-topic \
  --name "coupons" \
  --query "TopicArn" \
  --output text)

echo "coupons SNS topic created: ${TOPIC_ARN}"

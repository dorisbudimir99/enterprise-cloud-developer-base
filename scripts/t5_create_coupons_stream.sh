#!/bin/bash

set -e

STREAM_NAME="coupons"

if awslocal kinesis describe-stream-summary --stream-name "${STREAM_NAME}" >/dev/null 2>&1; then
  SHARD_COUNT=$(awslocal kinesis describe-stream-summary \
    --stream-name "${STREAM_NAME}" \
    --query "StreamDescriptionSummary.OpenShardCount" \
    --output text)

  if [ "${SHARD_COUNT}" != "5" ]; then
    awslocal kinesis update-shard-count \
      --stream-name "${STREAM_NAME}" \
      --target-shard-count 5 \
      --scaling-type UNIFORM_SCALING
    awslocal kinesis wait stream-exists --stream-name "${STREAM_NAME}"
  fi
else
  awslocal kinesis create-stream \
    --stream-name "${STREAM_NAME}" \
    --shard-count 5
  awslocal kinesis wait stream-exists --stream-name "${STREAM_NAME}"
fi

echo "coupons Kinesis stream is active with 5 shards"

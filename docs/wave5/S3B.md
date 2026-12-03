# S3b record, wave 5

Recorded. Not a redesign. Not a pass on a new UI.

Open Hood's existing bay is oil black `#0c1210`, fluorescent type, and a canary ticket. This wave does not restyle it. No new screenshots are committed. The lane file list does not include png paths, so `scripts/wave5/s3b-shots.sh` may write only under `/tmp` and must not deploy.

Status: NOT RUN for committed screenshot proof at 390, 1280, and 1440.

Reason: product source is frozen, this lane does not own image files, and a screenshot of the current bay would be a record of an unpatched page. Run the script only while `http://127.0.0.1:34026/` returns 200. If Chrome writes a file, the script prints `S3B_CAPTURED_NOT_COMMITTED`. That is still not a committed S3b proof.

Reduced motion: not retested. UNKNOWN.

Do not treat this note as an S3b pass.

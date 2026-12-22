import time
import httpcore
import httpx

_RETRYABLE_EXCEPTIONS = (
    httpx.ReadError,
    httpx.ConnectError,
    httpx.RemoteProtocolError,
    httpx.ReadTimeout,
    httpcore.ReadError,
    httpcore.ConnectError,
    httpcore.RemoteProtocolError,
    httpcore.ReadTimeout,
)


def run_with_retry(fn, tries: int = 3, base_delay: float = 0.15):
    """Call fn(), retrying with linear backoff on transient httpx/httpcore errors."""
    for attempt in range(1, tries + 1):
        try:
            return fn()
        except _RETRYABLE_EXCEPTIONS:
            if attempt >= tries:
                raise
            time.sleep(base_delay * attempt)

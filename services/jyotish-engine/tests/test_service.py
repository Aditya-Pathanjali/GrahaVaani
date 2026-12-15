from fastapi.testclient import TestClient

from jyotish import ENGINE_VERSION, snapshot
from jyotish.api.app import app

client = TestClient(app)


def test_health() -> None:
    res = client.get("/v1/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_version_reports_provenance() -> None:
    body = client.get("/v1/version").json()
    assert body["engine_version"] == ENGINE_VERSION
    assert body["vendor_snapshot"] == snapshot.fingerprint()
    assert body["swisseph"]


def test_vendor_snapshot_is_untouched() -> None:
    assert snapshot.verify() == []

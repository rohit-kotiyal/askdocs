from pgvector.django import CosineDistance

from .embeddings import embed_texts
from .models import Chunk


def search_chunks(organization, question, limit=5):
    query_vector = embed_texts([question])[0]
    return (
        Chunk.objects.filter(organization=organization, embedding__isnull=False)
        .select_related("document")
        .annotate(distance=CosineDistance("embedding", query_vector))
        .order_by("distance")[:limit]
    )
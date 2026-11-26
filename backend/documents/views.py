from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from accounts.permissions import IsOrgAdmin
from .models import Document
from .serializers import DocumentSerializer
from django.db import transaction
from .tasks import process_document
from .search import search_chunks



class DocumentViewSet(viewsets.ModelViewSet):
    serializer_class = DocumentSerializer

    def get_queryset(self):
        return Document.objects.filter(organization=self.request.user.organization)

    def get_permissions(self):
        if self.action in ("list", "retreive"):
            return [IsAuthenticated()]
        return [IsOrgAdmin()]

    def perform_create(self, serializer):
        document = serializer.save(
            organization=self.request.user.organization,
            uploaded_by=self.request.user,
        )

        transaction.on_commit(lambda: process_document.delay(document.id))
        

class SearchView(APIView):
    def get(self, request):
        question = request.query_params.get("q", "").strip()
        if not question:
            return Response({"q": ["This query parameter is required."]}, status=400)
        chunks = search_chunks(request.user.organization, question, limit=5)

        return Response(
            [
                {
                    "chunk_id": c.id,
                    "document_id": c.document_id,
                    "document_title": c.document.title,
                    "index": c.index,
                    "content": c.content,
                    "distance": round(float(c.distance), 4),
                }
                for c in chunks
            ]
        )
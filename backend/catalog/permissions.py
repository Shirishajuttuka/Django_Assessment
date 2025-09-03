from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsAdminOrCreatorCanEdit(BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return user.is_staff or getattr(obj, "created_by_id", None) == user.id

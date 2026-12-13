from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.token_blacklist.models import OutstandingToken
from rest_framework_simplejwt.tokens import RefreshToken


class InvalidRefreshToken(Exception):
    pass


def blacklist_refresh_token(raw_token: str) -> None:
    """Refresh token'ı iptal eder; sonra /auth/refresh ile yeni access alınamaz."""
    try:
        RefreshToken(raw_token).blacklist()
    except TokenError as exc:
        raise InvalidRefreshToken(str(exc))


def revoke_all_tokens(user) -> None:
    for token in OutstandingToken.objects.filter(user=user):
        try:
            RefreshToken(token.token).blacklist()
        except TokenError:
            pass  # süresi dolmuş ya da zaten iptal edilmiş


def change_password(user, new_password: str) -> None:
    user.set_password(new_password)
    user.save(update_fields=["password"])
    revoke_all_tokens(user)  # diğer cihazlardaki oturumlar da kapanır

import uuid
from datetime import datetime
from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str | None] = mapped_column(String(120), nullable=True)
    bio: Mapped[str | None] = mapped_column(String(180), nullable=True)
    avatar_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    banner_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    preferences: Mapped["UserPreference | None"] = relationship(
        back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    playlists: Mapped[list["Playlist"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    liked_songs: Mapped[list["LikedSong"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )

    def to_dict(self) -> dict:
        display_name = self.full_name or self.email.split("@")[0]
        return {
            "id": str(self.id),
            "email": self.email,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "user_metadata": {
                "full_name": display_name,
                "name": display_name,
                "bio": self.bio or "",
                "avatar_url": self.avatar_url or "",
                "banner_url": self.banner_url or "",
            },
        }


class UserPreference(Base):
    __tablename__ = "user_preferences"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    favorite_genres: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    onboarding_completed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    user: Mapped["User"] = relationship(back_populates="preferences")

    def to_dict(self) -> dict:
        return {
            "user_id": str(self.user_id),
            "favorite_genres": self.favorite_genres or [],
            "onboarding_completed": bool(self.onboarding_completed),
        }


class Playlist(Base):
    __tablename__ = "playlists"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    image_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_public: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    user: Mapped["User"] = relationship(back_populates="playlists")
    tracks: Mapped[list["PlaylistTrack"]] = relationship(
        back_populates="playlist", cascade="all, delete-orphan", order_by="PlaylistTrack.position"
    )

    def to_dict(self, include_tracks: bool = False) -> dict:
        data = {
            "id": str(self.id),
            "user_id": str(self.user_id),
            "name": self.name,
            "description": self.description or "",
            "image_url": self.image_url or "",
            "is_public": self.is_public,
            "track_count": len(self.tracks) if self.tracks is not None else 0,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
        if include_tracks:
            data["tracks"] = [t.to_dict() for t in self.tracks]
        return data


class PlaylistTrack(Base):
    __tablename__ = "playlist_tracks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    playlist_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("playlists.id", ondelete="CASCADE"), index=True, nullable=False
    )
    spotify_id: Mapped[str] = mapped_column(String(100), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    artists: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    album: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)
    image_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    preview_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    duration_ms: Mapped[int | None] = mapped_column(Integer, nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    added_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    playlist: Mapped["Playlist"] = relationship(back_populates="tracks")

    def to_dict(self) -> dict:
        return {
            "id": self.spotify_id,
            "row_id": self.id,
            "spotify_id": self.spotify_id,
            "name": self.name,
            "artists": self.artists or [],
            "album": self.album or {"name": "", "images": [{"url": self.image_url or ""}]},
            "image_url": self.image_url or "",
            "preview_url": self.preview_url,
            "duration_ms": self.duration_ms,
            "added_at": self.added_at.isoformat() if self.added_at else None,
        }


class LikedSong(Base):
    __tablename__ = "liked_songs"
    __table_args__ = (
        UniqueConstraint("user_id", "spotify_id", name="uq_user_liked_song"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    spotify_id: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    artist: Mapped[str | None] = mapped_column(String(255), nullable=True)
    artists: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    album: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)
    image_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    preview_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    duration_ms: Mapped[int | None] = mapped_column(Integer, nullable=True)
    played_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    user: Mapped["User"] = relationship(back_populates="liked_songs")

    def to_dict(self) -> dict:
        artists_list = self.artists if self.artists else ([{"name": self.artist}] if self.artist else [])
        album_obj = self.album if self.album else {
            "name": "",
            "images": [{"url": self.image_url}] if self.image_url else [],
        }
        return {
            "id": self.spotify_id,
            "row_id": self.id,
            "spotify_id": self.spotify_id,
            "name": self.name,
            "artist": self.artist or (artists_list[0]["name"] if artists_list else ""),
            "artists": artists_list,
            "album": album_obj,
            "image_url": self.image_url
            or (album_obj.get("images", [{}])[0].get("url") if album_obj.get("images") else ""),
            "preview_url": self.preview_url,
            "duration_ms": self.duration_ms,
            "played_at": self.played_at.isoformat() if self.played_at else None,
        }

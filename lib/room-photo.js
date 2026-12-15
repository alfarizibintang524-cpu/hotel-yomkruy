const PHOTOS_BY_TYPE = {
  standard: "/kamar/standard.jpg",
  deluxe: "/kamar/deluxe.jpg",
  suite: "/kamar/suite.jpg",
};

export function getRoomPhoto(type, photo) {
  if (
    typeof photo === "string" &&
    (photo.startsWith("/kamar/") || photo.startsWith("/media/kamar/"))
  ) return photo;
  return PHOTOS_BY_TYPE[String(type).trim().toLowerCase()] || "/kamar/placeholder.svg";
}

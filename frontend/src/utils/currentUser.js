export function getCurrentUserName() {
  return localStorage.getItem("sb_user_name") || "You"
}
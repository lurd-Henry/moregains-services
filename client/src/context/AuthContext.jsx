const register = async (userData) => {
  const response = await api.post(
    "/api/auth/register",
    userData
  );

  const receivedToken = response.data.token;

  if (!receivedToken) {
    throw new Error("Authentication token was not returned.");
  }

  localStorage.setItem("moregains_token", receivedToken);

  setToken(receivedToken);
  setUser(response.data.user);

  return response.data.user;
};
export default useAuth;

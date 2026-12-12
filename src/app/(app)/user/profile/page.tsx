import { auth } from "@/auth/auth";
import EditProfilePage from "@/views/edit-profile";
import { redirect } from "next/navigation";

const UserEditProfileRoute = async () => {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  return <EditProfilePage />;
};

export default UserEditProfileRoute;

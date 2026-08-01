import { redirect } from "next/navigation";

export default function CartCompatibilityRoute() {
  redirect("/?bag=open");
}

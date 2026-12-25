import { getDesign } from "@/lib/db";
import { PageTitle } from "../bits";
import DesignForm from "./DesignForm";

export const metadata = { title: "Web Design" };

export default async function DesignPage() {
  const design = await getDesign();
  return (
    <>
      <PageTitle title="Web Design" sub="Choose the home page animation, product card style and colours. Saving changes the live site straight away." />
      <DesignForm design={design} />
    </>
  );
}

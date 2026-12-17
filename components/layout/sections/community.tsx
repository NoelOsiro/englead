import { AuthLinks } from "@/components/auth-links";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Landmark } from "lucide-react";

export const CommunitySection = () => {
  return (
    <section id="community" className="py-12 mx-auto sm:py-20">
      <hr className="border-secondary" />
      <div className="container mx-auto py-20 sm:py-20">
        <div className="mx-auto lg:w-[60%]">
          <Card className="flex flex-col items-center justify-center border-none bg-background text-center shadow-none">
            <CardHeader>
              <CardTitle className="flex flex-col items-center text-4xl font-bold md:text-5xl">
                <Landmark aria-hidden="true" className="mb-4 size-10 text-primary" />
                <span>
                  Build a clearer
                  <span className="bg-gradient-to-r from-[#D247BF] to-primary bg-clip-text pl-2 text-transparent">
                    CPD record
                  </span>
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xl text-muted-foreground lg:w-[80%]">
              Create your member account to start using the EngLead Kenya CPD foundation.
            </CardContent>

            <CardFooter>
              <div className="w-full">
                <AuthLinks prominent />
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
      <hr className="border-secondary" />
    </section>
  );
};

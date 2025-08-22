import AppLayout from "@/components/layout/AppLayout";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";
import { ProfileBreadcrumb } from "@/components/prescription/ProfileBreadcrumb";
import { AcademicDetailsForm } from "@/components/forms/AcademicDetailsForm";
import { AddressSection } from "@/components/forms/AddressSection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import React, { useState } from "react";

const sections = ["basic", "academic", "address"] as const;
type Section = (typeof sections)[number];

export default function Profile() {
  const [section, setSection] = useState<Section>("basic");

  return (
    <AppLayout>
      <div className="space-y-4">
        <ProfileBreadcrumb
          current={section}
          onChange={(s) => setSection(s as Section)}
        />
        <ResizablePanelGroup direction="horizontal" className="gap-4">
          <ResizablePanel defaultSize={60} minSize={40}>
            <div className="space-y-6">
              {section === "basic" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Doctor Basic Details</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {/* You can add a BasicForm for doctor if needed */}
                    <div className="text-muted-foreground">
                      Basic details section (add fields as needed)
                    </div>
                  </CardContent>
                </Card>
              )}
              {section === "academic" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Academic Details</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <AcademicDetailsForm />
                  </CardContent>
                </Card>
              )}
              {section === "address" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Address</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <AddressSection />
                  </CardContent>
                </Card>
              )}
            </div>
          </ResizablePanel>
          <ResizableHandle className="hidden lg:flex" />
          <ResizablePanel
            defaultSize={40}
            minSize={30}
            className="hidden lg:block"
          >
            <Card>
              <CardHeader>
                <CardTitle>Doctor Details</CardTitle>
              </CardHeader>
              <CardContent>
                {/* Doctor details preview, can fetch from localStorage or context */}
                <DoctorDetailsPreview />
              </CardContent>
            </Card>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </AppLayout>
  );
}

function DoctorDetailsPreview() {
  // Fetch from localStorage for demo
  let academic = null;
  let addresses = null;
  try {
    academic = JSON.parse(
      localStorage.getItem("docrx_academic_details") || "null"
    );
    addresses = JSON.parse(
      localStorage.getItem("docrx_address_list") || "null"
    );
  } catch {}
  return (
    <div className="space-y-4">
      <div>
        <div className="font-semibold">Academic Details</div>
        {academic ? (
          <ul className="text-sm list-disc ml-4">
            <li>Degree: {academic.degree}</li>
            <li>
              Specialisation: {academic.specialisation} (
              {academic.specialisation_degree})
            </li>
            <li>
              Super Specialisation: {academic.superSpecialisation} (
              {academic.superSpecialisation_degree})
            </li>
            <li>Other: {academic.otherDetails}</li>
          </ul>
        ) : (
          <div className="text-muted-foreground">
            No academic details saved.
          </div>
        )}
      </div>
      <div>
        <div className="font-semibold">Addresses</div>
        {Array.isArray(addresses) && addresses.length > 0 ? (
          <ul className="text-sm space-y-2">
            {addresses.map((a: any, i: number) => (
              <li key={i} className="border rounded p-2">
                <div className="font-medium">{a.dispensaryName}</div>
                <div>
                  {a.streetName}, {a.city}, {a.state}-{a.postal}
                </div>
                <div>Days: {a.practiceDays?.join(" ")}</div>
                <div>
                  Hours: {a.practiceHours?.startTime} -{" "}
                  {a.practiceHours?.endTime}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-muted-foreground">No addresses saved.</div>
        )}
      </div>
    </div>
  );
}

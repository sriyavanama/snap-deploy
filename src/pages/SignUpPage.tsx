import { SignUp } from "@clerk/clerk-react";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Get Started</h1>
          <p className="text-muted-foreground">Create your SnapDeploy account</p>
        </div>
        <SignUp 
          routing="path"
          path="/sign-up"
          redirectUrl="/home"
          signInUrl="/sign-in"
          appearance={{
            elements: {
              formButtonPrimary: "bg-primary hover:bg-primary-glow",
              card: "shadow-card border",
              headerTitle: "text-foreground",
              headerSubtitle: "text-muted-foreground",
              socialButtonsBlockButton: "border hover:bg-accent",
              formFieldInput: "border-input",
              footerActionLink: "text-primary hover:text-primary-glow"
            }
          }}
        />
      </div>
    </div>
  );
}
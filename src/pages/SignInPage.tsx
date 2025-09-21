import { SignIn } from "@clerk/clerk-react";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
          <p className="text-muted-foreground">Sign in to your SnapDeploy account</p>
        </div>
        <SignIn 
          routing="path"
          path="/sign-in"
          redirectUrl="/home"
          signUpUrl="/sign-up"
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
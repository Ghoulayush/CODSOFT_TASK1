import Link from "next/link"
import {
  LayoutDashboard,
  Users,
  School,
  FileText,
  CreditCard,
  BarChart3,
  ArrowRight,
  CheckCircle2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-6">
              EduManage
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A full-stack education management platform for managing students,
              teachers, attendance, examinations, fees, and academic records.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/login">Get Started</Link>
              </Button>
              <Button variant="outline" asChild size="lg" className="w-full sm:w-auto">
                <Link href="#features">Explore Features</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="px-4 py-20 sm:px-6 lg:px-8 border-y border-border bg-muted/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-foreground mb-4">Everything you need</h2>
            <p className="text-muted-foreground">Digitize your institution's complete academic workflow.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <FeatureCard
              icon={Users}
              title="Student Management"
              description="Enroll, track, and maintain complete student profiles and records."
            />
            <FeatureCard
              icon={School}
              title="Classes & Teachers"
              description="Manage teachers, assign subjects, and organize classes and sections."
            />
            <FeatureCard
              icon={FileText}
              title="Attendance"
              description="Mark daily attendance for students and teachers with instant reports."
            />
            <FeatureCard
              icon={BarChart3}
              title="Examinations & Results"
              description="Create exams, record marks, compute grades, and publish results."
            />
            <FeatureCard
              icon={CreditCard}
              title="Fee Management"
              description="Generate invoices, track payments, and issue receipts."
            />
            <FeatureCard
              icon={LayoutDashboard}
              title="Role-Based Dashboards"
              description="Dedicated dashboards for administrators, teachers, and students."
            />
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-foreground mb-6">Ready to digitize your institution?</h2>
          <p className="text-muted-foreground mb-8">Join hundreds of schools using EduManage to streamline academic administration.</p>
          <Button size="lg" asChild className="shadow-lg">
            <Link href="/login">Create Admin Account</Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border bg-muted/50 px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>EduManage. Built with Next.js, Node.js, PostgreSQL & Prisma.</p>
          <p>© {new Date().getFullYear()} EduManage. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

interface FeatureCardProps {
  icon: React.ElementType
  title: string
  description: string
}

function FeatureCard({ icon: Icon, title, description }: FeatureCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow group">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Icon className="h-5 w-5 text-primary group-hover:text-primary/80 transition-colors" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
    </Card>
  )
}

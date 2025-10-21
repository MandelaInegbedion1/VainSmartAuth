import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, RotateCcw, CheckCircle, XCircle, Clock, AlertTriangle, Package, CreditCard, Truck } from "lucide-react";
import { Link } from "wouter";

export default function Returns() {
  const returnPolicies = [
    {
      category: "Standard Returns",
      icon: <RotateCcw className="w-5 h-5" />,
      timeframe: "30 days",
      description: "Most items can be returned within 30 days of delivery",
      conditions: [
        "Item must be unused and in original condition",
        "Original packaging and tags must be included",
        "Receipt or proof of purchase required",
        "Item must be in resalable condition"
      ]
    },
    {
      category: "Electronics",
      icon: <Package className="w-5 h-5" />,
      timeframe: "14 days",
      description: "Electronics have a shorter return window due to rapid technology changes",
      conditions: [
        "All accessories and cables must be included",
        "Software must be uninstalled/unregistered",
        "No physical damage or water damage",
        "Original warranty cards included"
      ]
    },
    {
      category: "Fashion Items", 
      icon: <CheckCircle className="w-5 h-5" />,
      timeframe: "30 days",
      description: "Clothing and accessories with flexible return policy",
      conditions: [
        "Tags must be attached and unremoved",
        "No signs of wear, stains, or odors",
        "Shoes must have original box and be unworn outside",
        "Undergarments cannot be returned for hygiene reasons"
      ]
    }
  ];

  const nonReturnableItems = [
    "Personal care and hygiene products",
    "Perishable goods and food items",
    "Custom or personalized products",
    "Digital downloads and software licenses",
    "Gift cards and vouchers",
    "Opened cosmetics and beauty products",
    "Plants and live animals",
    "Items marked as final sale"
  ];

  const returnSteps = [
    {
      step: 1,
      title: "Initiate Return",
      description: "Log in to your account and find your order in 'My Orders' section",
      icon: <Package className="w-5 h-5" />
    },
    {
      step: 2, 
      title: "Select Items",
      description: "Choose which items you want to return and specify the reason",
      icon: <CheckCircle className="w-5 h-5" />
    },
    {
      step: 3,
      title: "Print Label",
      description: "Download and print your prepaid return shipping label",
      icon: <Truck className="w-5 h-5" />
    },
    {
      step: 4,
      title: "Package Items",
      description: "Securely package items with all original accessories",
      icon: <Package className="w-5 h-5" />
    },
    {
      step: 5,
      title: "Ship Back",
      description: "Drop off at shipping location or schedule pickup",
      icon: <Truck className="w-5 h-5" />
    },
    {
      step: 6,
      title: "Get Refund",
      description: "Receive refund within 3-5 business days after inspection",
      icon: <CreditCard className="w-5 h-5" />
    }
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/">
          <Button variant="ghost" size="sm" data-testid="button-back-home">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Home
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="heading-returns">Returns & Refunds</h1>
          <p className="text-muted-foreground mt-1">Easy returns with hassle-free refunds</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="hover-elevate" data-testid="card-start-return">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                <RotateCcw className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg">Start a Return</h3>
                <p className="text-muted-foreground text-sm">Return items from a recent order</p>
              </div>
              <Link href="/orders">
                <Button className="bg-blue-600 text-white hover:bg-blue-700">
                  Go to Orders
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate" data-testid="card-check-status">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-secondary/10">
                <Clock className="w-6 h-6 text-secondary-foreground" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg">Check Return Status</h3>
                <p className="text-muted-foreground text-sm">Track your return progress</p>
              </div>
              <Link href="/track-order">
                <Button className="bg-blue-600 text-white hover:bg-blue-700">
                  Track Return
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Return Policies */}
      <Card className="mb-8" data-testid="card-return-policies">
        <CardHeader>
          <CardTitle>Return Policies by Category</CardTitle>
          <CardDescription>Different product categories have different return windows and requirements</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {returnPolicies.map((policy, index) => (
              <div key={index} data-testid={`policy-${index}`}>
                <div className="flex items-center gap-3 mb-3">
                  {policy.icon}
                  <h3 className="font-semibold text-lg">{policy.category}</h3>
                  <Badge variant="outline">{policy.timeframe}</Badge>
                </div>
                <p className="text-muted-foreground mb-3">{policy.description}</p>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground ml-8">
                  {policy.conditions.map((condition, i) => (
                    <li key={i}>{condition}</li>
                  ))}
                </ul>
                {index < returnPolicies.length - 1 && <Separator className="mt-6" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* How to Return */}
      <Card className="mb-8" data-testid="card-return-steps">
        <CardHeader>
          <CardTitle>How to Return Items</CardTitle>
          <CardDescription>Follow these simple steps to return your purchase</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {returnSteps.map((step, index) => (
              <div key={index} className="flex items-start gap-4" data-testid={`step-${index}`}>
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground font-semibold">
                  {step.step}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    {step.icon}
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Non-Returnable Items */}
      <Card className="mb-8" data-testid="card-non-returnable">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            Items That Cannot Be Returned
          </CardTitle>
          <CardDescription>These items are final sale and cannot be returned for health, safety, or legal reasons</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {nonReturnableItems.map((item, index) => (
              <div key={index} className="flex items-center gap-2" data-testid={`non-returnable-${index}`}>
                <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span className="text-sm">{item}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Refund Information */}
      <Card className="mb-8" data-testid="card-refund-info">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Refund Information
          </CardTitle>
          <CardDescription>How and when you'll receive your refund</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2">Refund Timeline</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Processing: 1-2 business days after we receive your return</li>
                <li>• Credit/Debit Cards: 3-5 business days</li>
                <li>• Bank Transfers: 5-7 business days</li>
                <li>• Mobile Money: 1-2 business days</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Refund Methods</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Refunds are issued to original payment method</li>
                <li>• Store credit available for faster processing</li>
                <li>• Exchange option for same-value items</li>
                <li>• Partial refunds for damaged packaging</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Support */}
      <Card data-testid="card-return-support">
        <CardHeader>
          <CardTitle>Need Help with Returns?</CardTitle>
          <CardDescription>Our customer service team is here to assist you</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mx-auto mb-3">
                <Package className="w-6 h-6 text-primary" />
              </div>
              <h4 className="font-semibold mb-1">Live Chat</h4>
              <p className="text-sm text-muted-foreground mb-3">Get instant help</p>
              <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700">Start Chat</Button>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mx-auto mb-3">
                <CreditCard className="w-6 h-6 text-primary" />
              </div>
              <h4 className="font-semibold mb-1">Email Support</h4>
              <p className="text-sm text-muted-foreground mb-3">support@vainsmart.com</p>
              <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700">Send Email</Button>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mx-auto mb-3">
                <Truck className="w-6 h-6 text-primary" />
              </div>
              <h4 className="font-semibold mb-1">Phone Support</h4>
              <p className="text-sm text-muted-foreground mb-3">+234 800 123 4567</p>
              <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700">Call Now</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
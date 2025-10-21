import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Truck, Clock, MapPin, DollarSign, Package, AlertTriangle, Phone, Mail, CheckCircle } from "lucide-react";
import { Link } from "wouter";

export default function Shipping() {
  const shippingMethods = [
    {
      name: "Standard Shipping",
      icon: <Truck className="w-5 h-5" />,
      delivery: "3-7 business days",
      cost: "From ₦5,000",
      description: "Reliable delivery for everyday orders",
      features: [
        "Tracking included",
        "Insurance up to ₦100,000",
        "Delivery confirmation",
        "Free for orders over ₦100,000"
      ]
    },
    {
      name: "Express Shipping", 
      icon: <Clock className="w-5 h-5" />,
      delivery: "1-3 business days",
      cost: "From ₦15,000",
      description: "Fast delivery for urgent orders",
      features: [
        "Priority handling",
        "Real-time tracking",
        "Insurance up to ₦500,000",
        "SMS notifications"
      ]
    },
    {
      name: "Next Day Delivery",
      icon: <CheckCircle className="w-5 h-5" />,
      delivery: "Next business day",
      cost: "From ₦25,000", 
      description: "Get your order tomorrow (major cities only)",
      features: [
        "Order by 2 PM cutoff",
        "Guaranteed delivery",
        "Premium tracking",
        "Signature required"
      ]
    }
  ];

  const shippingZones = [
    {
      zone: "Zone 1 - Major Cities",
      locations: ["Lagos, Abuja, Kano (Nigeria)", "Accra, Kumasi (Ghana)", "Nairobi, Mombasa (Kenya)", "Johannesburg, Cape Town (South Africa)"],
      standard: "₦5,000",
      express: "₦15,000",
      nextDay: "₦25,000",
      timeframe: "1-3 days"
    },
    {
      zone: "Zone 2 - Regional Cities",
      locations: ["Port Harcourt, Ibadan (Nigeria)", "Tema, Tamale (Ghana)", "Kisumu, Eldoret (Kenya)", "Durban, Pretoria (South Africa)"],
      standard: "₦8,000",
      express: "₦20,000", 
      nextDay: "N/A",
      timeframe: "2-5 days"
    },
    {
      zone: "Zone 3 - Rural Areas",
      locations: ["Smaller towns and rural areas in all supported countries"],
      standard: "₦12,000",
      express: "₦30,000",
      nextDay: "N/A",
      timeframe: "5-10 days"
    }
  ];

  const shippingFAQ = [
    {
      question: "When do you ship orders?",
      answer: "Orders are processed and shipped Monday through Friday, excluding holidays. Orders placed by 2 PM are typically shipped the same day."
    },
    {
      question: "Do you ship internationally?", 
      answer: "Currently, we only ship within Nigeria, Ghana, Kenya, and South Africa. International shipping to other countries is not yet available."
    },
    {
      question: "How can I track my shipment?",
      answer: "Once your order ships, you'll receive a confirmation email with a tracking number. You can track your package on our Track Your Order page or through our mobile app."
    },
    {
      question: "What if my package is delayed?",
      answer: "If your package is significantly delayed, we'll notify you immediately and provide updated tracking information. Contact our support team for assistance."
    },
    {
      question: "Can I change my shipping address?",
      answer: "You can change your shipping address within 1 hour of placing your order. After that, contact customer support - we'll try to update it if the package hasn't shipped yet."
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
          <h1 className="text-3xl font-bold text-foreground" data-testid="heading-shipping">Shipping Information</h1>
          <p className="text-muted-foreground mt-1">Everything you need to know about delivery options and costs</p>
        </div>
      </div>

      {/* Quick Info Banner */}
      <Card className="mb-8 bg-primary/5 border-primary/20" data-testid="card-free-shipping">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Free Standard Shipping</h3>
              <p className="text-muted-foreground">On orders over ₦100,000 to all major cities</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Shipping Methods */}
      <Card className="mb-8" data-testid="card-shipping-methods">
        <CardHeader>
          <CardTitle>Shipping Options</CardTitle>
          <CardDescription>Choose the delivery speed that works best for you</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {shippingMethods.map((method, index) => (
              <div key={index} data-testid={`method-${index}`}>
                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                    {method.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">{method.name}</h3>
                      <Badge variant="outline">{method.delivery}</Badge>
                      <Badge variant="secondary">{method.cost}</Badge>
                    </div>
                    <p className="text-muted-foreground mb-3">{method.description}</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                      {method.features.map((feature, i) => (
                        <div key={i} className="flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-green-600 flex-shrink-0" />
                          <span className="text-muted-foreground">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                {index < shippingMethods.length - 1 && <Separator className="mt-6" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Shipping Zones & Costs */}
      <Card className="mb-8" data-testid="card-shipping-zones">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Shipping Zones & Costs
          </CardTitle>
          <CardDescription>Delivery costs and timeframes by location</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {shippingZones.map((zone, index) => (
              <div key={index} className="border rounded-lg p-4" data-testid={`zone-${index}`}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-lg">{zone.zone}</h3>
                  <Badge variant="outline">{zone.timeframe}</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-4">{zone.locations.join(", ")}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-muted rounded-md">
                    <p className="font-medium">Standard</p>
                    <p className="text-lg font-semibold text-primary">{zone.standard}</p>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-md">
                    <p className="font-medium">Express</p>
                    <p className="text-lg font-semibold text-primary">{zone.express}</p>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-md">
                    <p className="font-medium">Next Day</p>
                    <p className="text-lg font-semibold text-primary">{zone.nextDay}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Important Information */}
      <Card className="mb-8" data-testid="card-shipping-important">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            Important Shipping Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-2">Processing Time</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• Standard items: 1-2 business days</li>
                  <li>• Custom/made-to-order: 3-5 business days</li>
                  <li>• Electronics: 1-3 business days (quality check)</li>
                  <li>• Large items: 2-4 business days (special handling)</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Delivery Requirements</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• Signature required for orders over ₦200,000</li>
                  <li>• Valid phone number needed for delivery</li>
                  <li>• Someone must be present to receive package</li>
                  <li>• Alternative pickup locations available</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Restricted Items</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• Hazardous materials and chemicals</li>
                  <li>• Perishable goods (except express shipping)</li>
                  <li>• Items exceeding 50kg weight limit</li>
                  <li>• Prohibited items per local regulations</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Holiday Shipping</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• No shipping on public holidays</li>
                  <li>• Extended processing during peak seasons</li>
                  <li>• Holiday cutoff dates will be announced</li>
                  <li>• Express shipping may have limited availability</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* FAQ */}
      <Card className="mb-8" data-testid="card-shipping-faq">
        <CardHeader>
          <CardTitle>Frequently Asked Questions</CardTitle>
          <CardDescription>Common questions about shipping and delivery</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {shippingFAQ.map((faq, index) => (
              <div key={index} data-testid={`faq-${index}`}>
                <h4 className="font-semibold mb-2">{faq.question}</h4>
                <p className="text-muted-foreground">{faq.answer}</p>
                {index < shippingFAQ.length - 1 && <Separator className="mt-4" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Contact Support */}
      <Card data-testid="card-shipping-support">
        <CardHeader>
          <CardTitle>Need Shipping Help?</CardTitle>
          <CardDescription>Our shipping team is ready to assist you</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mx-auto mb-3">
                <Package className="w-6 h-6 text-primary" />
              </div>
              <h4 className="font-semibold mb-1">Live Chat</h4>
              <p className="text-sm text-muted-foreground mb-3">Get instant shipping help</p>
              <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700">Start Chat</Button>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mx-auto mb-3">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              <h4 className="font-semibold mb-1">Email Support</h4>
              <p className="text-sm text-muted-foreground mb-3">shipping@vainsmart.com</p>
              <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700">Send Email</Button>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mx-auto mb-3">
                <Phone className="w-6 h-6 text-primary" />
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
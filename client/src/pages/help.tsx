import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowLeft, Search, Phone, Mail, MessageCircle, HelpCircle, Package, CreditCard, Truck, RotateCcw } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";

export default function Help() {
  const [searchQuery, setSearchQuery] = useState("");

  const faqCategories = [
    {
      title: "Order & Account",
      icon: <Package className="w-5 h-5" />,
      questions: [
        {
          question: "How do I place an order?",
          answer: "To place an order, browse products, add items to your cart, and proceed to checkout. You'll need to create an account and provide shipping information to complete your purchase."
        },
        {
          question: "How do I track my order?",
          answer: "Once your order ships, you'll receive a tracking number via email. You can also track your order by visiting the 'My Orders' section in your account or using our Track Your Order page."
        },
        {
          question: "Can I modify or cancel my order?",
          answer: "You can modify or cancel your order within 1 hour of placing it. After that, orders are processed and cannot be changed. Contact customer support if you need assistance."
        },
        {
          question: "How do I reset my password?",
          answer: "Click 'Forgot Password' on the login page, enter your email address, and we'll send you instructions to reset your password."
        }
      ]
    },
    {
      title: "Payment & Billing",
      icon: <CreditCard className="w-5 h-5" />,
      questions: [
        {
          question: "What payment methods do you accept?",
          answer: "We accept major credit cards (Visa, MasterCard, American Express), bank transfers, and mobile money payments available in your region."
        },
        {
          question: "Is my payment information secure?",
          answer: "Yes, we use industry-standard encryption to protect your payment information. All transactions are processed securely through certified payment providers."
        },
        {
          question: "When will I be charged?",
          answer: "Your card is charged immediately when you place your order. For bank transfers, payment must be completed within 24 hours to secure your order."
        },
        {
          question: "Can I get a refund?",
          answer: "Yes, we offer refunds within 30 days of delivery for eligible items. Items must be in original condition and packaging. See our Refund Policy for details."
        }
      ]
    },
    {
      title: "Shipping & Delivery",
      icon: <Truck className="w-5 h-5" />,
      questions: [
        {
          question: "How much does shipping cost?",
          answer: "Shipping costs vary by location and order size. Standard shipping within major cities starts from $5. Free shipping is available for orders over $100."
        },
        {
          question: "How long does delivery take?",
          answer: "Delivery times vary by location: 1-3 business days for major cities, 3-7 days for other areas. Express shipping options are available for faster delivery."
        },
        {
          question: "Do you ship internationally?",
          answer: "Currently, we ship within Nigeria, Ghana, Kenya, and South Africa. International shipping to other countries is not yet available."
        },
        {
          question: "What if my package is damaged or lost?",
          answer: "If your package arrives damaged or goes missing, contact us immediately. We'll investigate and provide a replacement or full refund."
        }
      ]
    },
    {
      title: "Returns & Exchanges",
      icon: <RotateCcw className="w-5 h-5" />,
      questions: [
        {
          question: "What is your return policy?",
          answer: "We offer 30-day returns for most items. Products must be unused, in original packaging, and in resalable condition. Some items like perishables and personal care products cannot be returned."
        },
        {
          question: "How do I return an item?",
          answer: "Visit our Refund Policy page to initiate a return. You'll receive a prepaid return label and instructions for sending back your item."
        },
        {
          question: "Can I exchange an item?",
          answer: "Yes, exchanges are available for the same product in different sizes or colors, subject to availability. The exchange process is similar to returns."
        },
        {
          question: "When will I receive my refund?",
          answer: "Refunds are processed within 3-5 business days after we receive and inspect your returned item. It may take additional time for the refund to appear in your account."
        }
      ]
    }
  ];

  const filteredCategories = faqCategories.map(category => ({
    ...category,
    questions: category.questions.filter(q => 
      searchQuery === "" || 
      q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.questions.length > 0);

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
          <h1 className="text-3xl font-bold text-foreground" data-testid="heading-help-center">Help Center</h1>
          <p className="text-muted-foreground mt-1">Find answers to common questions and get support</p>
        </div>
      </div>

      {/* Search Section */}
      <Card className="mb-8" data-testid="card-help-search">
        <CardContent className="pt-6">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              type="text"
              placeholder="Search for help..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-help-search"
            />
          </div>
        </CardContent>
      </Card>

      {/* Contact Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="text-center hover-elevate" data-testid="card-contact-chat">
          <CardContent className="pt-6">
            <MessageCircle className="w-12 h-12 mx-auto mb-4 text-primary" />
            <h3 className="font-semibold text-lg mb-2">Live Chat</h3>
            <p className="text-muted-foreground text-sm mb-4">Chat with our support team</p>
            <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700">
              Start Chat
            </Button>
          </CardContent>
        </Card>

        <Card className="text-center hover-elevate" data-testid="card-contact-email">
          <CardContent className="pt-6">
            <Mail className="w-12 h-12 mx-auto mb-4 text-primary" />
            <h3 className="font-semibold text-lg mb-2">Email Support</h3>
            <p className="text-muted-foreground text-sm mb-4">support@vainsmart.com</p>
            <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700">
              Send Email
            </Button>
          </CardContent>
        </Card>

        <Card className="text-center hover-elevate" data-testid="card-contact-phone">
          <CardContent className="pt-6">
            <Phone className="w-12 h-12 mx-auto mb-4 text-primary" />
            <h3 className="font-semibold text-lg mb-2">Phone Support</h3>
            <p className="text-muted-foreground text-sm mb-4">+234 800 123 4567</p>
            <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700">
              Call Now
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* FAQ Sections */}
      <div className="space-y-6">
        {filteredCategories.map((category, categoryIndex) => (
          <Card key={categoryIndex} data-testid={`card-faq-${categoryIndex}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {category.icon}
                {category.title}
              </CardTitle>
              <CardDescription>
                Frequently asked questions about {category.title.toLowerCase()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible>
                {category.questions.map((faq, index) => (
                  <AccordionItem key={index} value={`${categoryIndex}-${index}`}>
                    <AccordionTrigger className="text-left" data-testid={`trigger-faq-${categoryIndex}-${index}`}>
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent data-testid={`content-faq-${categoryIndex}-${index}`}>
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredCategories.length === 0 && searchQuery && (
        <Card className="text-center" data-testid="card-no-results">
          <CardContent className="pt-6">
            <HelpCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No results found</h3>
            <p className="text-muted-foreground mb-6">
              We couldn't find any help articles matching "{searchQuery}". Try different keywords or contact our support team.
            </p>
            <Button onClick={() => setSearchQuery("")} data-testid="button-clear-search">
              Clear Search
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
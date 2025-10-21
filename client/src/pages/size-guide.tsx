import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Ruler, Shirt, ShoppingBag, User, AlertTriangle, HelpCircle } from "lucide-react";
import { Link } from "wouter";

export default function SizeGuide() {
  const clothingSizes = [
    { size: "XS", chest: "32-34", waist: "26-28", hip: "34-36", height: "5'2\"-5'4\"" },
    { size: "S", chest: "36-38", waist: "30-32", hip: "38-40", height: "5'4\"-5'6\"" },
    { size: "M", chest: "40-42", waist: "34-36", hip: "42-44", height: "5'6\"-5'8\"" },
    { size: "L", chest: "44-46", waist: "38-40", hip: "46-48", height: "5'8\"-5'10\"" },
    { size: "XL", chest: "48-50", waist: "42-44", hip: "50-52", height: "5'10\"-6'0\"" },
    { size: "2XL", chest: "52-54", waist: "46-48", hip: "54-56", height: "6'0\"-6'2\"" },
    { size: "3XL", chest: "56-58", waist: "50-52", hip: "58-60", height: "6'2\"-6'4\"" }
  ];

  const shoeSizes = {
    men: [
      { us: "6", uk: "5.5", eu: "38", cm: "24.0" },
      { us: "7", uk: "6", eu: "39", cm: "25.0" },
      { us: "8", uk: "7", eu: "41", cm: "26.0" },
      { us: "9", uk: "8", eu: "42", cm: "27.0" },
      { us: "10", uk: "9", eu: "43", cm: "28.0" },
      { us: "11", uk: "10", eu: "44", cm: "29.0" },
      { us: "12", uk: "11", eu: "46", cm: "30.0" }
    ],
    women: [
      { us: "5", uk: "2.5", eu: "35", cm: "21.5" },
      { us: "6", uk: "3.5", eu: "36", cm: "22.5" },
      { us: "7", uk: "4.5", eu: "37", cm: "23.5" },
      { us: "8", uk: "5.5", eu: "38", cm: "24.5" },
      { us: "9", uk: "6.5", eu: "39", cm: "25.5" },
      { us: "10", uk: "7.5", eu: "41", cm: "26.5" },
      { us: "11", uk: "8.5", eu: "42", cm: "27.5" }
    ]
  };

  const accessorySizes = [
    {
      category: "Rings",
      sizes: [
        { size: "5", circumference: "49.3mm", diameter: "15.7mm" },
        { size: "6", circumference: "51.9mm", diameter: "16.5mm" },
        { size: "7", circumference: "54.4mm", diameter: "17.3mm" },
        { size: "8", circumference: "57.0mm", diameter: "18.1mm" },
        { size: "9", circumference: "59.5mm", diameter: "19.0mm" },
        { size: "10", circumference: "62.1mm", diameter: "19.8mm" }
      ]
    },
    {
      category: "Watches",
      sizes: [
        { size: "Small", wrist: "5.5\"-6.5\"", case: "36-38mm" },
        { size: "Medium", wrist: "6.5\"-7.5\"", case: "40-42mm" },
        { size: "Large", wrist: "7.5\"-8.5\"", case: "44-46mm" },
        { size: "Extra Large", wrist: "8.5\"+", case: "48mm+" }
      ]
    }
  ];

  const measurementTips = [
    {
      title: "Chest/Bust Measurement",
      instruction: "Measure around the fullest part of your chest/bust, keeping the measuring tape parallel to the ground.",
      icon: <User className="w-5 h-5" />
    },
    {
      title: "Waist Measurement", 
      instruction: "Measure around your natural waistline, which is typically the narrowest part of your torso.",
      icon: <User className="w-5 h-5" />
    },
    {
      title: "Hip Measurement",
      instruction: "Measure around the fullest part of your hips, typically about 7-9 inches below your waistline.",
      icon: <User className="w-5 h-5" />
    },
    {
      title: "Foot Length",
      instruction: "Stand on a piece of paper and mark the longest point of your foot, then measure the distance.",
      icon: <Ruler className="w-5 h-5" />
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
          <h1 className="text-3xl font-bold text-foreground" data-testid="heading-size-guide">Size Guide</h1>
          <p className="text-muted-foreground mt-1">Find your perfect fit with our comprehensive sizing charts</p>
        </div>
      </div>

      {/* Important Note */}
      <Card className="mb-8 border-orange-200 bg-orange-50 dark:bg-orange-900/10" data-testid="card-size-note">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-orange-900 dark:text-orange-100 mb-2">Important Sizing Information</h3>
              <p className="text-orange-800 dark:text-orange-200 text-sm">
                Sizes may vary between brands and manufacturers. Always check individual product descriptions for specific sizing information. 
                When in doubt, consider sizing up for comfort. We offer easy returns if the size doesn't fit perfectly.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Size Chart Tabs */}
      <Tabs defaultValue="clothing" className="mb-8">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="clothing" data-testid="tab-clothing">
            <Shirt className="w-4 h-4 mr-2" />
            Clothing
          </TabsTrigger>
          <TabsTrigger value="shoes" data-testid="tab-shoes">
            <ShoppingBag className="w-4 h-4 mr-2" />
            Shoes
          </TabsTrigger>
          <TabsTrigger value="accessories" data-testid="tab-accessories">
            <User className="w-4 h-4 mr-2" />
            Accessories
          </TabsTrigger>
        </TabsList>

        {/* Clothing Sizes */}
        <TabsContent value="clothing" data-testid="content-clothing">
          <Card>
            <CardHeader>
              <CardTitle>Clothing Size Chart</CardTitle>
              <CardDescription>All measurements are in inches unless otherwise specified</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full table-auto">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-2 font-semibold">Size</th>
                      <th className="text-left py-3 px-2 font-semibold">Chest/Bust</th>
                      <th className="text-left py-3 px-2 font-semibold">Waist</th>
                      <th className="text-left py-3 px-2 font-semibold">Hip</th>
                      <th className="text-left py-3 px-2 font-semibold">Height</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clothingSizes.map((size, index) => (
                      <tr key={index} className="border-b hover:bg-muted/50" data-testid={`clothing-size-${index}`}>
                        <td className="py-3 px-2">
                          <Badge variant="outline">{size.size}</Badge>
                        </td>
                        <td className="py-3 px-2 text-muted-foreground">{size.chest}"</td>
                        <td className="py-3 px-2 text-muted-foreground">{size.waist}"</td>
                        <td className="py-3 px-2 text-muted-foreground">{size.hip}"</td>
                        <td className="py-3 px-2 text-muted-foreground">{size.height}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Shoe Sizes */}
        <TabsContent value="shoes" data-testid="content-shoes">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Men's Shoes */}
            <Card>
              <CardHeader>
                <CardTitle>Men's Shoe Sizes</CardTitle>
                <CardDescription>International size conversions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full table-auto">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 px-1 font-semibold text-sm">US</th>
                        <th className="text-left py-2 px-1 font-semibold text-sm">UK</th>
                        <th className="text-left py-2 px-1 font-semibold text-sm">EU</th>
                        <th className="text-left py-2 px-1 font-semibold text-sm">CM</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shoeSizes.men.map((size, index) => (
                        <tr key={index} className="border-b hover:bg-muted/50" data-testid={`men-shoe-${index}`}>
                          <td className="py-2 px-1 text-sm">{size.us}</td>
                          <td className="py-2 px-1 text-sm text-muted-foreground">{size.uk}</td>
                          <td className="py-2 px-1 text-sm text-muted-foreground">{size.eu}</td>
                          <td className="py-2 px-1 text-sm text-muted-foreground">{size.cm}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Women's Shoes */}
            <Card>
              <CardHeader>
                <CardTitle>Women's Shoe Sizes</CardTitle>
                <CardDescription>International size conversions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full table-auto">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 px-1 font-semibold text-sm">US</th>
                        <th className="text-left py-2 px-1 font-semibold text-sm">UK</th>
                        <th className="text-left py-2 px-1 font-semibold text-sm">EU</th>
                        <th className="text-left py-2 px-1 font-semibold text-sm">CM</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shoeSizes.women.map((size, index) => (
                        <tr key={index} className="border-b hover:bg-muted/50" data-testid={`women-shoe-${index}`}>
                          <td className="py-2 px-1 text-sm">{size.us}</td>
                          <td className="py-2 px-1 text-sm text-muted-foreground">{size.uk}</td>
                          <td className="py-2 px-1 text-sm text-muted-foreground">{size.eu}</td>
                          <td className="py-2 px-1 text-sm text-muted-foreground">{size.cm}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Accessories */}
        <TabsContent value="accessories" data-testid="content-accessories">
          <div className="space-y-6">
            {accessorySizes.map((category, categoryIndex) => (
              <Card key={categoryIndex} data-testid={`accessory-category-${categoryIndex}`}>
                <CardHeader>
                  <CardTitle>{category.category}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full table-auto">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-2 font-semibold">Size</th>
                          {category.category === "Rings" ? (
                            <>
                              <th className="text-left py-3 px-2 font-semibold">Circumference</th>
                              <th className="text-left py-3 px-2 font-semibold">Diameter</th>
                            </>
                          ) : (
                            <>
                              <th className="text-left py-3 px-2 font-semibold">Wrist Size</th>
                              <th className="text-left py-3 px-2 font-semibold">Case Size</th>
                            </>
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {category.sizes.map((size: any, index: number) => (
                          <tr key={index} className="border-b hover:bg-muted/50" data-testid={`${category.category.toLowerCase()}-size-${index}`}>
                            <td className="py-3 px-2">
                              <Badge variant="outline">{size.size}</Badge>
                            </td>
                            <td className="py-3 px-2 text-muted-foreground">
                              {size.circumference || size.wrist}
                            </td>
                            <td className="py-3 px-2 text-muted-foreground">
                              {size.diameter || size.case}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* How to Measure */}
      <Card className="mb-8" data-testid="card-measurement-tips">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Ruler className="w-5 h-5" />
            How to Measure Yourself
          </CardTitle>
          <CardDescription>Follow these tips for accurate measurements</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {measurementTips.map((tip, index) => (
              <div key={index} className="flex items-start gap-4" data-testid={`measurement-tip-${index}`}>
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                  {tip.icon}
                </div>
                <div>
                  <h3 className="font-semibold mb-2">{tip.title}</h3>
                  <p className="text-muted-foreground text-sm">{tip.instruction}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Sizing Tips */}
      <Card className="mb-8" data-testid="card-sizing-tips">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5" />
            Sizing Tips & Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-3">General Guidelines</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Measure yourself without clothing for accuracy</li>
                <li>• Use a flexible measuring tape, not a ruler</li>
                <li>• Have someone help you measure for better results</li>
                <li>• Measure at the same time of day for consistency</li>
                <li>• When between sizes, consider the garment's fit preference</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">If You're Unsure</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Check the product's specific size chart</li>
                <li>• Read customer reviews for sizing feedback</li>
                <li>• Consider the fabric and fit style</li>
                <li>• Contact customer service for personalized help</li>
                <li>• Remember our easy return policy for exchanges</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Need Help Section */}
      <Card data-testid="card-size-help">
        <CardHeader>
          <CardTitle>Still Need Help Finding Your Size?</CardTitle>
          <CardDescription>Our team is here to help you find the perfect fit</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button className="flex-1 bg-blue-600 text-white hover:bg-blue-700" data-testid="button-contact-support">
              Contact Size Expert
            </Button>
            <Link href="/returns" className="flex-1">
              <Button className="w-full bg-blue-600 text-white hover:bg-blue-700" data-testid="button-returns-policy">
                View Returns Policy
              </Button>
            </Link>
          </div>
          <p className="text-center text-sm text-muted-foreground mt-4">
            Free exchanges available within 30 days of purchase
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
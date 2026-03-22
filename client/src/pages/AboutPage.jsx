import { Card, CardContent } from '../components/ui/card';
import { Target, Users, Award, TrendingUp } from 'lucide-react';

export default function AboutPage() {
  const values = [
    {
      icon: Target,
      title: 'Our Mission',
      description: 'To bridge the gap between talented students and industry-leading companies through meaningful internship experiences.',
    },
    {
      icon: Users,
      title: 'Community First',
      description: 'Building a supportive community where interns and companies can grow together.',
    },
    {
      icon: Award,
      title: 'Excellence',
      description: 'Committed to providing high-quality internship opportunities that foster professional growth.',
    },
    {
      icon: TrendingUp,
      title: 'Growth Focused',
      description: 'Helping students develop skills and gain experience that propels their careers forward.',
    },
  ];

  return (
    <div className="py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h1 className="text-4xl font-bold text-[#1F2A37] mb-4">About Skill Nest</h1>
          <p className="text-xl text-[#5B667A]">
            Empowering the next generation of professionals through meaningful internship experiences
          </p>
        </div>

        <div className="max-w-4xl mx-auto mb-12">
          <Card>
            <CardContent className="p-8">
              <h2 className="text-2xl font-semibold text-[#1F2A37] mb-4">Our Story</h2>
              <div className="space-y-4 text-[#5B667A]">
                <p>
                  Founded in 2024, Skill Nest was born from a simple observation: talented students
                  often struggle to find quality internship opportunities, while companies miss out
                  on exceptional talent due to inefficient hiring processes.
                </p>
                <p>
                  We created Skill Nest to solve this challenge by building a platform that connects
                  students with companies in a seamless, transparent, and efficient way. Our system
                  goes beyond just matching—we provide tools for tracking progress, managing daily
                  activities, and ensuring successful internship experiences for all parties.
                </p>
                <p>
                  Today, we're proud to have helped thousands of students launch their careers and
                  enabled hundreds of companies to discover and nurture emerging talent.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((value, index) => {
            const Icon = value.icon;
            return (
              <Card key={index}>
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 bg-[#18C08F]/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Icon className="h-6 w-6 text-[#18C08F]" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#1F2A37] mb-2">
                    {value.title}
                  </h3>
                  <p className="text-sm text-[#5B667A]">{value.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

'use client';

import { motion } from 'motion/react';
import { Star } from 'lucide-react';

const testimonials = [
  {
    id: 1,
    name: 'Sarah Jenkins',
    role: 'Product Manager at TechCorp',
    content: "I was struggling to write a cover letter that didn't sound generic. This tool generated a perfectly tailored letter in seconds. I got the interview and the job!",
    rating: 5,
  },
  {
    id: 2,
    name: 'David Chen',
    role: 'Senior Software Engineer',
    content: "The ATS-optimized resume summary highlighted exactly what recruiters were looking for. My callback rate doubled after using this generator.",
    rating: 5,
  },
  {
    id: 3,
    name: 'Emily Rodriguez',
    role: 'Marketing Director',
    content: "Worth every penny for the Pro version. I applied to 15 different roles and had a custom, high-quality cover letter for each one in under 10 minutes total.",
    rating: 5,
  },
];

export default function Testimonials() {
  return (
    <section className="py-24 bg-slate-950 relative border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-serif font-medium text-white mb-4">Loved by Job Seekers</h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">Join thousands of professionals who landed their dream roles using our AI tools.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-8 flex flex-col"
            >
              <div className="flex gap-1 mb-6">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <p className="text-slate-300 mb-8 flex-grow leading-relaxed">&quot;{testimonial.content}&quot;</p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-amber-500 font-serif text-xl border border-slate-700">
                  {testimonial.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-white font-medium">{testimonial.name}</h4>
                  <p className="text-slate-500 text-sm">{testimonial.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

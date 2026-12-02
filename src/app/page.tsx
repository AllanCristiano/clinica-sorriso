import Nav from "@/components/Nav";
import ScrollVideoTour from "@/components/ScrollVideoTour";
import Testimonials from "@/components/Testimonials";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main>
      <Nav />
      <ScrollVideoTour />
      <Testimonials />
      <Contact />
      <Footer />
    </main>
  );
}

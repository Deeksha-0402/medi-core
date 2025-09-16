import React, { useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Carousel from "react-bootstrap/Carousel";
import { FaSearch } from "react-icons/fa";

const Home = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const services = [
    "General Health Services",
    "Cardiac Services",
    "ECG Monitoring Services",
    "Special Services for Children, Pregnant Women, and Seniors",
    "Diabetes (Sugar) & Hypertension (BP) Consultation",
    "Specialized Women’s Health Services",
    "Pediatric Services (Child Specialist)",
    "Skin, Hair & Nail Disease Treatment",
    "Allergy Diagnosis and Treatment",
    "Asthma and Respiratory Disorders Treatment",
    "Fever, Infections, and General Health Issues",
    "Thyroid & Hormonal Disease Treatment",
    "Specialized Blood and Urine Tests",
    "Regular Health Check-ups & Family Health Counseling",
    "Preventive Health Guidance and Seasonal Disease Awareness",
  ];
  const filteredServices = services.filter((service) =>
    service.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
     
      <div className="container my-5">
        {/* Welcome Info */}
        <div className="jumbotron bg-light text-center rounded p-5 shadow-sm border border-info">
          <h1 className="display-4 text-primary">Your Health, Our Priority</h1>
          <p className="lead text-secondary">Comprehensive Care for You and Your Family</p>
        </div>

        {/* Image Slider */}
        <Carousel className="mb-5">
          <Carousel.Item>
            <img
              className="d-block w-100"
              src="/image5.jpg"
              alt="First slide"
              style={{ height: "600px", objectFit: "cover", border: '1px solid #e0f2f7' }}
            />
          </Carousel.Item>
          <Carousel.Item>
            <img
              className="d-block w-100"
              src="/image2.jpg"
              alt="Second slide"
              style={{ height: "600px", objectFit: "cover", border: '1px solid #e0f2f7' }}
            />
          </Carousel.Item>
          <Carousel.Item>
            <img
              className="d-block w-100"
              src="/image3.jpg"
              alt="Third slide"
              style={{ height: "600px", objectFit: "cover", border: '1px solid #e0f2f7' }}
            />
          </Carousel.Item>
        </Carousel>

        {/* Search Section */}
        <div className="mb-5">
          <div className="input-group my-3">
            <input
              type="text"
              className="form-control border-info"
              placeholder="Search for services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <span className="input-group-text bg-primary text-white border-primary">
              <FaSearch />
            </span>
          </div>
        </div>

        {/* Services Section */}
        <div className="my-5">
          <h3 className="text-primary text-center mb-4">Our Services</h3>
          <div className="row d-flex justify-content-center">
            {filteredServices.length > 0 ? (
              filteredServices.map((service, index) => (
                <div key={index} className="col-md-4 mb-4">
                  <div className="card border-info h-100 shadow-sm">
                    <div className="card-body bg-light">
                      <h5 className="card-title text-info">{service}</h5>
                      {/* You can add more details or links for each service here */}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-12 text-center">
                <p className="text-secondary">No services found matching your search.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      
    </>
  );
};

export default Home;
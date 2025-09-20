import React, { useEffect, useState } from 'react'
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import axios from 'axios';
import API_LINK from '../../API/API';
import './Categories.css'
import { Link } from 'react-router-dom';


function Categories() {
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        const fetchCategories = async () => {
        try {
            const catRes = await axios.get(`${API_LINK}/api/categories`, {
                params: {
                    populate: '*'
                }
            });
            setCategories(catRes.data.data); 
            console.log(catRes.data.data);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    }
    fetchCategories();
    }, []);


    const categoriesImages = [
        {
            name: "Business",
            img: "/images/businessCat.jpeg"
        },
        {
            name: "Art",
            img: "/images/artCat.jpeg"
        },
        {
            name: "Cooking",
            img: "/images/cooking.jpg"
        },
        {
            name: "Fantasy",
            img: "/images/fantasy.jpg"
        },
        {
            name: "History",
            img: "/images/history.jpeg"
        },
        {
            name: "Kids",
            img: "/images/kids.jpeg"
        },
        {
            name: "Romance",
            img: "/images/romance.jpeg"
        },
        {
            name: "Sports",
            img: "/images/sports.jpg"
        }
        
    ]

  return (
    <div className=''>
      <Swiper
        modules={[Pagination]}
        pagination={{ clickable: true }}
        slidesPerView={4}
        spaceBetween={30}
        breakpoints={{
          320: { slidesPerView: 1 },
          850: { slidesPerView: 2 },
          1250: { slidesPerView: 3 },

        }}
      >
        {categories.map((category) => {
            const matchedName = categoriesImages.find(catImg => catImg.name === category?.category_name);
        return (
        <SwiperSlide
           key={category.id}
           className='slide-card'
        >
            <Link to={`categorybooks/${category.documentId}`} className='text-decoration-none text-white'>
            {/* <div className='category-card'> */}
                {matchedName && (
                <div 
                className='category-content  h-100 w-100 d-flex justify-content-end align-items-center'
                style={{backgroundImage: `url('${matchedName.img}')`}}
                >
                    <div className="line-white"></div>
                    <p className='category-name'>{category.category_name}</p>
                </div>
                )
                }
            {/* </div> */}
            </Link>
        </SwiperSlide>
);
        })}

      </Swiper>
    </div>
  )
}

export default Categories

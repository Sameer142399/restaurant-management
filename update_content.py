import os
import re

def update_file(filepath, replacements):
    if not os.path.exists(filepath):
        print(f"File not found: {filepath}")
        return False
    
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    original = content
    for old, new in replacements:
        content = content.replace(old, new)
    
    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated: {filepath}")
        return True
    else:
        print(f"No changes: {filepath}")
        return False

# Indian-themed image URLs from Unsplash
IMAGES = {
    'images/about.jpg': 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1920',
    'images/about_intro.jpg': 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800',
    'images/chef_1.jpg': 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=400',
    'images/chef_2.jpg': 'https://images.unsplash.com/photo-1583394293214-28ded15ee548?w=400',
    'images/chef_3.jpg': 'https://images.unsplash.com/photo-1566554273541-37a9ca77b91f?w=400',
    'images/chef_4.jpg': 'https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?w=400',
    'images/blog_1.jpg': 'https://images.unsplash.com/photo-1585937421612-70a008356f36?w=800',
    'images/blog_2.jpg': 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800',
    'images/blog_3.jpg': 'https://images.unsplash.com/photo-1606471191009-63994c53433b?w=800',
    'images/blog_4.jpg': 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=800',
    'images/blog_5.jpg': 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800',
    'images/blog_6.jpg': 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800',
    'images/home.jpg': 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=1920',
    'images/menu.jpg': 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1920',
    'images/testimonials.jpg': 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1920',
    'images/contact.jpg': 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1920',
    'images/starters.jpg': 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800',
    'images/main.jpg': 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800',
    'images/deserts.jpg': 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=800',
    'images/sig.jpg': 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800',
    'images/sig_1.jpg': 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=800',
    'images/sig_2.jpg': 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=800',
    'images/sig_3.jpg': 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=800',
    'images/intro_1.jpg': 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600',
    'images/intro_2.jpg': 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600',
    'images/video.jpg': 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1920',
    'images/blog.jpg': 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1920',
    'images/reservations.jpg': 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1920',
    'images/elements.jpg': 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1920',
}

# Update image URLs in all HTML files
for filename in os.listdir('.'):
    if filename.endswith('.html'):
        with open(filename, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original = content
        for old_path, new_url in IMAGES.items():
            content = content.replace(f'src="{old_path}"', f'src="{new_url}"')
            content = content.replace(f"data-image-src=\"{old_path}\"", f'data-image-src="{new_url}"')
        
        if content != original:
            with open(filename, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"Updated images in: {filename}")

# Common Lorem ipsum text to replace
COMMON_LOREM = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio. Suspendisse potenti. Vivamus luctus diam eu neque rutrum, vitae aliquet dolor venenatis. Nulla consequat fringilla massa."

# ========== INDEX.HTML ==========
update_file('index.html', [
    # Hero section
    ('<div class="home_subtitle page_subtitle">The Venue is</div>\n\t\t\t\t\t\t\t<div class="home_title"><h1>An Extraordinery Experience</h1></div>\n\t\t\t\t\t\t\t<div class="home_text ml-auto mr-auto">\n\t\t\t\t\t\t\t\t<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus.</p>\n\t\t\t\t\t\t\t</div>',
     '<div class="home_subtitle page_subtitle">Welcome to Spice Hub</div>\n\t\t\t\t\t\t\t<div class="home_title"><h1>Authentic Hyderabadi Cuisine</h1></div>\n\t\t\t\t\t\t\t<div class="home_text ml-auto mr-auto">\n\t\t\t\t\t\t\t\t<p>Experience the rich flavors of Hyderabad at Spice Hub. From world-famous biryanis to delectable kebabs, we bring the authentic taste of Indian cuisine to your table with traditional recipes and premium ingredients.</p>\n\t\t\t\t\t\t\t</div>'),
    
    # Intro section
    ('<div class="intro_subtitle page_subtitle">Something new</div>\n\t\t\t\t\t\t<div class="intro_title"><h2>An Extraordinery Experience</h2></div>\n\t\t\t\t\t\t<div class="intro_text">\n\t\t\t\t\t\t\t<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio. Suspendisse potenti. Vivamus luctus diam eu neque rutrum, vitae aliquet dolor venenatis. Nulla consequat fringilla massa.</p>\n\t\t\t\t\t\t</div>',
     '<div class="intro_subtitle page_subtitle">Our Heritage</div>\n\t\t\t\t\t\t<div class="intro_title"><h2>A Legacy of Flavor</h2></div>\n\t\t\t\t\t\t<div class="intro_text">\n\t\t\t\t\t\t\t<p>Spice Hub celebrates the rich culinary heritage of Hyderabad. Our chefs masterfully blend traditional spices and techniques passed down through generations. Each dish tells a story of Nizami culture, from our slow-cooked biryanis to our aromatic curries. We source the finest ingredients and prepare everything fresh daily to ensure an unforgettable dining experience.</p>\n\t\t\t\t\t\t</div>'),
    
    # Video section
    ('<div class="video_section_title">Food for the soul</div>',
     '<div class="video_section_title">The Art of Indian Cooking</div>'),
    
    # Signature dish
    ('<div class="sig_subtitle page_subtitle">Something new</div>\n\t\t\t\t\t\t\t<div class="sig_title"><h1>Our Signature Dish</h1></div>\n\t\t\t\t\t\t\t<div class="rating_r sig_rating rating_r_5\"><i></i><i></i><i></i><i></i><i></i></div>\n\t\t\t\t\t\t\t<div class="sig_name_container d-flex flex-row align-items-start justify-content-start\">\n\t\t\t\t\t\t\t\t<div class="sig_name">Pork Tenderloin marinated in Green Pepper</div>\n\t\t\t\t\t\t\t\t<div class="sig_price ml-auto">$20</div>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="sig_content_list">\n\t\t\t\t\t\t\t\t<ul class="d-flex flex-row align-items-center justify-content-start">\n\t\t\t\t\t\t\t\t\t<li>Pork</li>\n\t\t\t\t\t\t\t\t\t<li>Tenderloin</li>\n\t\t\t\t\t\t\t\t\t<li>Green Pepper</li>\n\t\t\t\t\t\t\t\t\t<li>Veggies</li>\n\t\t\t\t\t\t\t\t</ul>\n\t\t\t\t\t\t\t</div>',
     '<div class="sig_subtitle page_subtitle">Chef\'s Special</div>\n\t\t\t\t\t\t\t<div class="sig_title"><h1>Our Signature Dish</h1></div>\n\t\t\t\t\t\t\t<div class="rating_r sig_rating rating_r_5\"><i></i><i></i><i></i><i></i><i></i></div>\n\t\t\t\t\t\t\t<div class="sig_name_container d-flex flex-row align-items-start justify-content-start">\n\t\t\t\t\t\t\t\t<div class="sig_name">Hyderabadi Chicken Biryani</div>\n\t\t\t\t\t\t\t\t<div class="sig_price ml-auto">₹280</div>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="sig_content_list">\n\t\t\t\t\t\t\t\t<ul class="d-flex flex-row align-items-center justify-content-start">\n\t\t\t\t\t\t\t\t\t<li>Basmati Rice</li>\n\t\t\t\t\t\t\t\t\t<li>Aged Chicken</li>\n\t\t\t\t\t\t\t\t\t<li>Saffron</li>\n\t\t\t\t\t\t\t\t\t<li>Hyderabadi Spices</li>\n\t\t\t\t\t\t\t\t</ul>\n\t\t\t\t\t\t\t</div>'),
    
    # Menu descriptions
    ('<div class="themenu_stars text-center page_subtitle">5 Stars</div>',
     '<div class="themenu_stars text-center page_subtitle">Authentic Taste</div>'),
    
    # Footer about
    ('<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio. Suspendisse potenti. Vivamus luctus diam eu neque rutrum, vitae aliquet dolor venenatis. Nulla consequat fringilla massa.</p>',
     '<p>Spice Hub brings the authentic flavors of Hyderabad to your table. Our master chefs prepare each dish with traditional recipes and the finest spices. From our signature biryanis to freshly baked naan, every bite is a celebration of Indian culinary heritage. Join us for an unforgettable dining experience.</p>'),
])

# ========== ABOUT.HTML ==========
update_file('about.html', [
    # Hero subtitle
    ('<div class="home_subtitle page_subtitle">The Venue is</div>',
     '<div class="home_subtitle page_subtitle">Our Story</div>'),
    
    # Intro section
    ('<div class="intro_subtitle page_subtitle">Something new</div>\n\t\t\t\t\t\t<div class="intro_title"><h2>An Extraordinery Experience</h2></div>\n\t\t\t\t\t\t<div class="intro_text">\n\t\t\t\t\t\t\t<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio. Suspendisse potenti. Vivamus luctus diam eu neque rutrum, vitae aliquet dolor venenatis. Nulla consequat fringilla massa.</p>\n\t\t\t\t\t\t</div>',
     '<div class="intro_subtitle page_subtitle">Established 2010</div>\n\t\t\t\t\t\t<div class="intro_title"><h2>A Journey of Flavors</h2></div>\n\t\t\t\t\t\t<div class="intro_text">\n\t\t\t\t\t\t\t<p>Founded in the heart of Hyderabad, Spice Hub began as a small family kitchen sharing authentic Nizami recipes with the community. Over the years, we have grown into a beloved restaurant while staying true to our roots. Our commitment to quality ingredients, traditional cooking methods, and warm hospitality has made us a destination for food lovers seeking genuine Indian cuisine.</p>\n\t\t\t\t\t\t</div>'),
    
    # Chefs section
    ('<div class="section_subtitle page_subtitle">Something new</div>\n\t\t\t\t\t\t<div class="section_title"><h1>Meet the Chefs</h1></div>',
     '<div class="section_subtitle page_subtitle">Our Kitchen</div>\n\t\t\t\t\t\t<div class="section_title"><h1>Meet the Chefs</h1></div>'),
    
    ('<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio. Suspendisse potenti. Vivamus luctus diam eu neque rutrum, vitae aliquet dolor venenatis. Nulla consequat fringilla.</p>',
     '<p>Our culinary team brings decades of experience in authentic Indian cooking. Trained in the traditional kitchens of Hyderabad, each chef specializes in different aspects of our menu. From the perfect biryani to delicate desserts, their passion for Indian cuisine shines through every dish they create.</p>'),
    
    ('<p>Sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio. Suspendisse potenti. Vivamus luctus diam eu neque rutrum, vitae aliquet dolor venenatis. Nulla consequat fringilla.</p>',
     '<p>We believe in preserving the authentic flavors of Hyderabad while embracing modern presentation. Our chefs use time-honored techniques like slow-cooking in copper handis and clay tandoor ovens to bring out the rich, complex flavors that make our cuisine truly special.</p>'),
    
    # Chef names
    ('<div class="chef_name">Maria Smith</div>\n\t\t\t\t\t\t\t<div class="chef_subtitle">Top Chef</div>',
     '<div class="chef_name">Chef Rajesh Kumar</div>\n\t\t\t\t\t\t\t<div class="chef_subtitle">Head Chef</div>'),
    
    ('<div class="chef_name">William Jones</div>\n\t\t\t\t\t\t\t<div class="chef_subtitle">Sauce Chef</div>',
     '<div class="chef_name">Chef Priya Sharma</div>\n\t\t\t\t\t\t\t<div class="chef_subtitle">Biryani Specialist</div>'),
    
    ('<div class="chef_name">Julien Williams</div>\n\t\t\t\t\t\t\t<div class="chef_subtitle">Sushi Chef</div>',
     '<div class="chef_name">Chef Ahmed Khan</div>\n\t\t\t\t\t\t\t<div class="chef_subtitle">Tandoor Master</div>'),
    
    ('<div class="chef_name">Suzie James</div>\n\t\t\t\t\t\t\t<div class="chef_subtitle">Sauce Chef</div>',
     '<div class="chef_name">Chef Lakshmi Reddy</div>\n\t\t\t\t\t\t\t<div class="chef_subtitle">Dessert Expert</div>'),
    
    # Testimonials
    ('<div class="section_subtitle page_subtitle">What they say</div>\n\t\t\t\t\t\t<div class="section_title"><h1>Testimonials</h1></div>',
     '<div class="section_subtitle page_subtitle">What they say</div>\n\t\t\t\t\t\t<div class="section_title"><h1>Guest Reviews</h1></div>'),
    
    ('<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio. Suspendisse potenti. Vivamus luctus diam eu neque rutrum, vitae aliquet dolor venenatis. Nulla consequat fringilla massa.</p>',
     '<p>The Hyderabadi Biryani here is absolutely incredible! The flavors are authentic and the aroma takes me back to the streets of Hyderabad. This is by far the best Indian restaurant in the city. The service is excellent and the ambiance is perfect for family dinners.</p>'),
    
    ('James Smith, <span>Client</span>',
     'Ravi Patel, <span>Regular Guest</span>'),
    
    # Footer about
    ('<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio.</p>',
     '<p>Spice Hub is Hyderabad\'s premier destination for authentic Indian cuisine. We combine traditional recipes with modern presentation to create unforgettable dining experiences. Our commitment to quality and hospitality has made us a favorite among locals and visitors alike.</p>'),
])

# ========== BLOG.HTML ==========
update_file('blog.html', [
    # Hero
    ('<div class="home_subtitle page_subtitle">The Venue</div>',
     '<div class="home_subtitle page_subtitle">Spice Hub</div>'),
    
    # Blog Post 1
    ('<div class="blog_post_title"><a href="#">Our Nomenee at the Restaurants Awards</a></div>\n\t\t\t\t\t\t\t<div class="blog_post_info">\n\t\t\t\t\t\t\t\t<ul class="d-flex flex-row align-items-center justify-content-start">\n\t\t\t\t\t\t\t\t\t<li>by <a href="#">George Smith</a></li>\n\t\t\t\t\t\t\t\t\t<li>in <a href="#">Lifestyle</a></li>\n\t\t\t\t\t\t\t\t\t<li><a href="#">2 Comments</a></li>\n\t\t\t\t\t\t\t\t</ul>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="blog_post_text">\n\t\t\t\t\t\t\t\t<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio. Suspendisse potenti.</p>\n\t\t\t\t\t\t\t</div>',
     '<div class="blog_post_title"><a href="#">The Art of Hyderabadi Biryani</a></div>\n\t\t\t\t\t\t\t<div class="blog_post_info">\n\t\t\t\t\t\t\t\t<ul class="d-flex flex-row align-items-center justify-content-start">\n\t\t\t\t\t\t\t\t\t<li>by <a href="#">Chef Rajesh</a></li>\n\t\t\t\t\t\t\t\t\t<li>in <a href="#">Recipes</a></li>\n\t\t\t\t\t\t\t\t\t<li><a href="#">12 Comments</a></li>\n\t\t\t\t\t\t\t\t</ul>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="blog_post_text">\n\t\t\t\t\t\t\t\t<p>Discover the secrets behind our world-famous Hyderabadi Biryani. Learn about the perfect blend of basmati rice, aged meats, and aromatic spices that create this iconic dish. We share our traditional cooking methods passed down through generations of master chefs.</p>\n\t\t\t\t\t\t\t</div>'),
    
    # Blog Post 2
    ('<div class="blog_post_title"><a href="#">Recipe of the week</a></div>\n\t\t\t\t\t\t\t<div class="blog_post_info">\n\t\t\t\t\t\t\t\t<ul class="d-flex flex-row align-items-center justify-content-start">\n\t\t\t\t\t\t\t\t\t<li>by <a href="#">George Smith</a></li>\n\t\t\t\t\t\t\t\t\t<li>in <a href="#">Lifestyle</a></li>\n\t\t\t\t\t\t\t\t\t<li><a href="#">2 Comments</a></li>\n\t\t\t\t\t\t\t\t</ul>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="blog_post_text">\n\t\t\t\t\t\t\t\t<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio. Suspendisse potenti.</p>\n\t\t\t\t\t\t\t</div>',
     '<div class="blog_post_title"><a href="#">Spices That Define Indian Cuisine</a></div>\n\t\t\t\t\t\t\t<div class="blog_post_info">\n\t\t\t\t\t\t\t\t<ul class="d-flex flex-row align-items-center justify-content-start">\n\t\t\t\t\t\t\t\t\t<li>by <a href="#">Chef Priya</a></li>\n\t\t\t\t\t\t\t\t\t<li>in <a href="#">Ingredients</a></li>\n\t\t\t\t\t\t\t\t\t<li><a href="#">8 Comments</a></li>\n\t\t\t\t\t\t\t\t</ul>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="blog_post_text">\n\t\t\t\t\t\t\t\t<p>Explore the essential spices that make Indian cuisine so flavorful. From fragrant cardamom and cumin to fiery red chilies and turmeric, understand how each spice contributes to the complex layers of flavor in our traditional dishes.</p>\n\t\t\t\t\t\t\t</div>'),
    
    # Blog Post 3
    ('<div class="blog_post_title"><a href="#">Our Nomenee at the Restaurants Awards</a></div>\n\t\t\t\t\t\t\t<div class="blog_post_info">\n\t\t\t\t\t\t\t\t<ul class="d-flex flex-row align-items-center justify-content-start">\n\t\t\t\t\t\t\t\t\t<li>by <a href="#">George Smith</a></li>\n\t\t\t\t\t\t\t\t\t<li>in <a href="#">Lifestyle</a></li>\n\t\t\t\t\t\t\t\t\t<li><a href="#">2 Comments</a></li>\n\t\t\t\t\t\t\t\t</ul>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="blog_post_text">\n\t\t\t\t\t\t\t\t<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio. Suspendisse potenti.</p>\n\t\t\t\t\t\t\t</div>',
     '<div class="blog_post_title"><a href="#">Tandoori Cooking: Ancient Techniques</a></div>\n\t\t\t\t\t\t\t<div class="blog_post_info">\n\t\t\t\t\t\t\t\t<ul class="d-flex flex-row align-items-center justify-content-start">\n\t\t\t\t\t\t\t\t\t<li>by <a href="#">Chef Ahmed</a></li>\n\t\t\t\t\t\t\t\t\t<li>in <a href="#">Techniques</a></li>\n\t\t\t\t\t\t\t\t\t<li><a href="#">15 Comments</a></li>\n\t\t\t\t\t\t\t\t</ul>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="blog_post_text">\n\t\t\t\t\t\t\t\t<p>Step into the world of tandoori cooking, where clay ovens reach scorching temperatures to create perfectly charred naan breads and succulent kebabs. Learn about the ancient art of tandoori cooking and how our masters maintain these traditional techniques.</p>\n\t\t\t\t\t\t\t</div>', 1),  # Only replace first occurrence, skip next ones
    
    # Blog Post 4
    ('<div class="blog_post_title"><a href="#">Our Nomenee at the Restaurants Awards</a></div>\n\t\t\t\t\t\t\t<div class="blog_post_info">\n\t\t\t\t\t\t\t\t<ul class="d-flex flex-row align-items-center justify-content-start">\n\t\t\t\t\t\t\t\t\t<li>by <a href="#">George Smith</a></li>\n\t\t\t\t\t\t\t\t\t<li>in <a href="#">Lifestyle</a></li>\n\t\t\t\t\t\t\t\t\t<li><a href="#">2 Comments</a></li>\n\t\t\t\t\t\t\t\t</ul>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="blog_post_text">\n\t\t\t\t\t\t\t\t<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio. Suspendisse potenti.</p>\n\t\t\t\t\t\t\t</div>',
     '<div class="blog_post_title"><a href="#">Naan: The Perfect Indian Bread</a></div>\n\t\t\t\t\t\t\t<div class="blog_post_info">\n\t\t\t\t\t\t\t\t<ul class="d-flex flex-row align-items-center justify-content-start">\n\t\t\t\t\t\t\t\t\t<li>by <a href="#">Chef Lakshmi</a></li>\n\t\t\t\t\t\t\t\t\t<li>in <a href="#">Breads</a></li>\n\t\t\t\t\t\t\t\t\t<li><a href="#">6 Comments</a></li>\n\t\t\t\t\t\t\t\t</ul>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="blog_post_text">\n\t\t\t\t\t\t\t\t<p>From butter naan to garlic naan, discover the art of making the perfect Indian bread. Our dough is fermented overnight and baked fresh in the tandoor, resulting in a soft, pillowy texture that perfectly complements our rich curries and gravies.</p>\n\t\t\t\t\t\t\t</div>', 1),
    
    # Blog Post 5
    ('<div class="blog_post_title"><a href="#">Our Nomenee at the Restaurants Awards</a></div>\n\t\t\t\t\t\t\t<div class="blog_post_info">\n\t\t\t\t\t\t\t\t<ul class="d-flex flex-row align-items-center justify-content-start">\n\t\t\t\t\t\t\t\t\t<li>by <a href="#">George Smith</a></li>\n\t\t\t\t\t\t\t\t\t<li>in <a href="#">Lifestyle</a></li>\n\t\t\t\t\t\t\t\t\t<li><a href="#">2 Comments</a></li>\n\t\t\t\t\t\t\t\t</ul>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="blog_post_text">\n\t\t\t\t\t\t\t\t<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio. Suspendisse potenti.</p>\n\t\t\t\t\t\t\t</div>',
     '<div class="blog_post_title"><a href="#">The Health Benefits of Indian Spices</a></div>\n\t\t\t\t\t\t\t<div class="blog_post_info">\n\t\t\t\t\t\t\t\t<ul class="d-flex flex-row align-items-center justify-content-start">\n\t\t\t\t\t\t\t\t\t<li>by <a href="#">Dr. Anita Rao</a></li>\n\t\t\t\t\t\t\t\t\t<li>in <a href="#">Health</a></li>\n\t\t\t\t\t\t\t\t\t<li><a href="#">20 Comments</a></li>\n\t\t\t\t\t\t\t\t</ul>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="blog_post_text">\n\t\t\t\t\t\t\t\t<p>Indian cuisine is not just delicious but also incredibly healthy. Turmeric has anti-inflammatory properties, cumin aids digestion, and cardamom is rich in antioxidants. Learn how our traditional spice blends contribute to both flavor and wellness.</p>\n\t\t\t\t\t\t\t</div>', 1),
    
    # Blog Post 6
    ('<div class="blog_post_title"><a href="#">Our Nomenee at the Restaurants Awards</a></div>\n\t\t\t\t\t\t\t<div class="blog_post_info">\n\t\t\t\t\t\t\t\t<ul class="d-flex flex-row align-items-center justify-content-start">\n\t\t\t\t\t\t\t\t\t<li>by <a href="#">George Smith</a></li>\n\t\t\t\t\t\t\t\t\t<li>in <a href="#">Lifestyle</a></li>\n\t\t\t\t\t\t\t\t\t<li><a href="#">2 Comments</a></li>\n\t\t\t\t\t\t\t\t</ul>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="blog_post_text">\n\t\t\t\t\t\t\t\t<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio. Suspendisse potenti.</p>\n\t\t\t\t\t\t\t</div>',
     '<div class="blog_post_title"><a href="#">Festive Indian Sweets and Desserts</a></div>\n\t\t\t\t\t\t\t<div class="blog_post_info">\n\t\t\t\t\t\t\t\t<ul class="d-flex flex-row align-items-center justify-content-start">\n\t\t\t\t\t\t\t\t\t<li>by <a href="#">Chef Lakshmi</a></li>\n\t\t\t\t\t\t\t\t\t<li>in <a href="#">Desserts</a></li>\n\t\t\t\t\t\t\t\t\t<li><a href="#">10 Comments</a></li>\n\t\t\t\t\t\t\t\t</ul>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="blog_post_text">\n\t\t\t\t\t\t\t\t<p>No Indian meal is complete without a sweet ending. From the syrupy goodness of Gulab Jamun to the creamy richness of Rasmalai, explore our collection of traditional Indian desserts. Each sweet is prepared with love using recipes handed down through generations.</p>\n\t\t\t\t\t\t\t</div>', 1),
    
    # Footer about
    ('<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio.</p>',
     '<p>Spice Hub brings the authentic flavors of Hyderabad to your table. Our master chefs prepare each dish with traditional recipes and the finest spices. From our signature biryanis to freshly baked naan, every bite is a celebration of Indian culinary heritage.</p>'),
])

# ========== CONTACT.HTML ==========
update_file('contact.html', [
    # Contact text
    ('<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio. Suspendisse potenti.</p>',
     '<p>We would love to hear from you! Whether you have a question about our menu, want to make a reservation, or simply want to share your feedback, our team is here to help. Visit us at our Hitech City location or reach out through any of the channels below. We look forward to serving you!</p>'),
    
    ('<p>Welcome to Spice Hub, located in Hyderabad, where we serve authentic Indian cuisine full of rich flavors and traditional taste. From delicious biryanis to freshly prepared curries and breads, every dish is made with quality ingredients and care.\n\nWe focus on providing great food, quick service, and a satisfying experience, whether you dine in or order online. At Spice Hub, your taste and satisfaction are our priority.</p>',
     '<p>Welcome to Spice Hub, located in the heart of Hyderabad, where we serve authentic Indian cuisine full of rich flavors and traditional taste. From delicious Hyderabadi biryanis to freshly prepared curries and breads, every dish is made with quality ingredients and care.\n\nWe focus on providing great food, quick service, and a satisfying experience, whether you dine in or order online. At Spice Hub, your taste and satisfaction are our priority.</p>'),
])

# ========== MENU.HTML ==========
update_file('menu.html', [
    # Menu descriptions
    ('<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio. Suspendisse potenti. Vivamus luctus diam eu neque rutrum, vitae aliquet dolor venenatis. Nulla consequat fringilla.</p>',
     '<p>Experience the rich and diverse flavors of Indian cuisine at Spice Hub. Our menu features traditional Hyderabadi dishes prepared with authentic spices and cooking techniques. From aromatic biryanis to flavorful curries, each dish is crafted to perfection by our master chefs.</p>'),
    
    ('<p>Sit amet, consectetur adipiscing elit. Donec malesuada lorem maximus mauris scelerisque, at rutrum nulla dictum. Ut ac ligula sapien. Suspendisse cursus faucibus finibus. Ut non justo eleifend, facilisis nibh ut, interdum odio. Suspendisse potenti. Vivamus luctus diam eu neque rutrum, vitae aliquet dolor venenatis. Nulla consequat fringilla.</p>',
     '<p>Our chefs use only the freshest ingredients and traditional recipes passed down through generations. Each dish tells a story of Hyderabad\'s rich culinary heritage, combining Mughlai influences with local Telugu flavors for an unforgettable dining experience.</p>'),
    
    # Signature dishes section
    ('<div class="section_subtitle page_subtitle">Something new</div>\n\t\t\t\t\t<div class="section_title"><h1>Our Signature Dishes</h1></div>',
     '<div class="section_subtitle page_subtitle">Chef\'s Special</div>\n\t\t\t\t\t<div class="section_title"><h1>Our Signature Dishes</h1></div>'),
    
    ('<div class="

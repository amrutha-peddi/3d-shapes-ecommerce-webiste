import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import 'bootstrap/dist/css/bootstrap.min.css';

// Removed: import 'bootstrap/dist/css/bootstrap.min.css';
import { Navbar, Container, Form, Row, Col, Card, Button } from 'react-bootstrap';

// --- Product Data ---
// In a real app, this would come from an API
const products = [
    {
        id: 1,
        name: 'GeoCube Pro',
        price: 129.99,
        description: 'A perfect cube for perfect solutions. Precision engineered.',
        modelType: 'box',
        color: 0x007bff, // Blue
    },
    {
        id: 2,
        name: 'Sphere of Influence',
        price: 149.99,
        description: 'Expand your reach with this flawless sphere of power.',
        modelType: 'sphere',
        color: 0x28a745, // Green
    },
    {
        id: 3,
        name: 'Torus of Travel',
        price: 199.99,
        description: 'Navigate complex journeys with this elegant torus.',
        modelType: 'torus',
        color: 0xdc3545, // Red
    },
    {
        id: 4,
        name: 'Cone of Creation',
        price: 99.99,
        description: 'The starting point of all great ideas. Sharp and focused.',
        modelType: 'cone',
        color: 0xffc107, // Yellow
    },
    {
        id: 5,
        name: 'Dodecahedron Dice',
        price: 79.99,
        description: 'For when you need to make a 20-sided decision.',
        modelType: 'dodecahedron',
        color: 0x17a2b8, // Teal
    },
    {
        id: 6,
        name: 'Icosahedron Core',
        price: 249.99,
        description: 'A complex core for complex systems. 20 faces of pure energy.',
        modelType: 'icosahedron',
        color: 0x6f42c1, // Indigo
    },
];

// --- 3D Logo Component ---
// This component encapsulates the Three.js logic for a single product
const ThreeDLogo = ({ modelType, color }) => {
    const mountRef = useRef(null);
    const sceneRef = useRef(new THREE.Scene());
    const cameraRef = useRef(null);
    const rendererRef = useRef(null);
    const modelRef = useRef(null);
    const isMouseDownRef = useRef(false);
    const previousMousePosRef = useRef({ x: 0, y: 0 });

    useEffect(() => {
        // --- Basic Scene Setup ---
        const currentMount = mountRef.current;
        const scene = sceneRef.current;
        scene.background = new THREE.Color(0xffffff);

        // --- Camera ---
        cameraRef.current = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
        cameraRef.current.position.z = 3;

        // --- Renderer ---
        rendererRef.current = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        rendererRef.current.setSize(currentMount.clientWidth, currentMount.clientHeight);
        currentMount.appendChild(rendererRef.current.domElement);

        // --- Lighting ---
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 10, 7.5);
        scene.add(directionalLight);

        // --- Geometry and Material ---
        let geometry;
        switch (modelType) {
            case 'sphere':
                geometry = new THREE.SphereGeometry(1, 32, 32);
                break;
            case 'torus':
                geometry = new THREE.TorusGeometry(0.8, 0.3, 16, 100);
                break;
            case 'cone':
                geometry = new THREE.ConeGeometry(1, 2, 32);
                break;
            case 'dodecahedron':
                geometry = new THREE.DodecahedronGeometry(1);
                break;
            case 'icosahedron':
                geometry = new THREE.IcosahedronGeometry(1);
                break;
            default: // box
                geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
                break;
        }
        const material = new THREE.MeshStandardMaterial({
            color: color,
            metalness: 0.5,
            roughness: 0.4
        });
        modelRef.current = new THREE.Mesh(geometry, material);
        scene.add(modelRef.current);

        // --- Animation Loop ---
        const animate = () => {
            if (!modelRef.current) return;
            if (!isMouseDownRef.current) {
                modelRef.current.rotation.y += 0.005;
            }
            rendererRef.current.render(scene, cameraRef.current);
            requestAnimationFrame(animate);
        };
        animate();

        // --- Event Handlers ---
        const handleMouseDown = (e) => {
            isMouseDownRef.current = true;
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            previousMousePosRef.current = { x: clientX, y: clientY };
        };

        const handleMouseUp = () => {
            isMouseDownRef.current = false;
        };

        const handleMouseMove = (e) => {
            if (!isMouseDownRef.current || !modelRef.current) return;
            e.preventDefault();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;

            const deltaX = clientX - previousMousePosRef.current.x;
            const deltaY = clientY - previousMousePosRef.current.y;

            modelRef.current.rotation.y += deltaX * 0.01;
            modelRef.current.rotation.x += deltaY * 0.01;

            previousMousePosRef.current = { x: clientX, y: clientY };
        };
        
        // --- Resize Handler ---
        const handleResize = () => {
            if (currentMount && rendererRef.current && cameraRef.current) {
                const width = currentMount.clientWidth;
                const height = currentMount.clientHeight;
                rendererRef.current.setSize(width, height);
                cameraRef.current.aspect = width / height;
                cameraRef.current.updateProjectionMatrix();
            }
        };

        // --- Add Event Listeners ---
        currentMount.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mouseup', handleMouseUp);
        currentMount.addEventListener('mousemove', handleMouseMove);
        currentMount.addEventListener('touchstart', handleMouseDown, { passive: false });
        window.addEventListener('touchend', handleMouseUp);
        currentMount.addEventListener('touchmove', handleMouseMove, { passive: false });
        window.addEventListener('resize', handleResize);

        // --- Cleanup ---
        return () => {
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('touchend', handleMouseUp);
            window.removeEventListener('resize', handleResize);
            if (currentMount && rendererRef.current) {
                currentMount.removeChild(rendererRef.current.domElement);
            }
        };
    }, [modelType, color]);

    return <div ref={mountRef} style={{ width: '100%', height: '250px', cursor: 'grab' }} onMouseDown={(e) => e.target.style.cursor = 'grabbing'} onMouseUp={(e) => e.target.style.cursor = 'grab'}></div>;
};


// --- Product Card Component ---
const ProductCard = ({ product }) => {
    return (
        <Col md={6} lg={4} className="mb-4">
            <Card className="h-100 shadow-sm border-0 rounded-lg">
                <ThreeDLogo modelType={product.modelType} color={product.color} />
                <Card.Body className="d-flex flex-column">
                    <Card.Title className="font-weight-bold">{product.name}</Card.Title>
                    <Card.Text className="text-muted flex-grow-1">{product.description}</Card.Text>
                    <div className="d-flex justify-content-between align-items-center mt-3">
                        <span className="h5 font-weight-bold text-primary">${product.price}</span>
                        <Button variant="primary">Add to Cart</Button>
                    </div>
                </Card.Body>
            </Card>
        </Col>
    );
};

// --- Main App Component ---
export default function App() {
    const [searchTerm, setSearchTerm] = useState('');

    // --- FIX: Load Bootstrap CSS from CDN ---
    useEffect(() => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css';
        link.integrity = 'sha384-9ndCyUaIbzAi2FUVXJi0CjmCapSmO7SnpJef0486qhLnuZ2cdeRhO02iuK6FUUVM';
        link.crossOrigin = 'anonymous';
        document.head.appendChild(link);

        // Cleanup function to remove the link when the component unmounts
        return () => {
            document.head.removeChild(link);
        };
    }, []); // Empty dependency array ensures this runs only once on mount

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ backgroundColor: '#f8f9fa' }}>
            {/* Header */}
            <Navbar bg="white" expand="lg" className="shadow-sm sticky-top">
                <Container>
                    <Navbar.Brand href="#home" className="font-weight-bold text-primary">3D-React Store</Navbar.Brand>
                    <Navbar.Toggle aria-controls="basic-navbar-nav" />
                    <Navbar.Collapse id="basic-navbar-nav">
                        <Form className="ms-auto d-flex">
                            <Form.Control
                                type="search"
                                placeholder="Search Products..."
                                className="me-2"
                                aria-label="Search"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </Form>
                    </Navbar.Collapse>
                </Container>
            </Navbar>

            {/* Product Grid */}
            <Container className="py-5">
                <h1 className="text-center mb-5">Our Products</h1>
                <Row>
                    {filteredProducts.length > 0 ? (
                        filteredProducts.map(product => <ProductCard key={product.id} product={product} />)
                    ) : (
                        <Col className="text-center text-muted">
                            <h3>No products found for "{searchTerm}"</h3>
                            <p>Try searching for something else!</p>
                        </Col>
                    )}
                </Row>
            </Container>
            
            {/* Footer */}
            <footer className="bg-white text-center py-4 mt-auto">
                <p className="mb-0">&copy; 2025 3D-React Store. All Rights Reserved.</p>
            </footer>
        </div>
    );
}

require('dotenv').config();
const { PrismaClient } = require('../generated/prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
    // ── Users ─────────────────────────────────────────────────────
    const usersData = [
        { name: 'Gerald Odokonyero', email: 'odokonyerogerald@gmail.com', phone: '+256700000001', role: 'admin', password: '0701193220Gerald' },
        { name: 'Edith Shanitah', email: 'shanitadith@gmail.com', phone: '+256700000002', role: 'editor', password: '123123123' },
        { name: 'Kats David', email: 'katsdavid72@gmail.com', phone: '+256700000003', role: 'viewer', password: '123123123' },
    ];

    for (const u of usersData) {
        const hashed = await bcrypt.hash(u.password, 10);
        await prisma.user.upsert({
            where: { email: u.email },
            update: {},
            create: { ...u, password: hashed },
        });
    }
    console.log('✅ Users seeded');

    // ── Blogs ──────────────────────────────────────────────────────
    const blogs = [
        {
            slug: 'future-makers-hackathon-2026-overview',
            title: 'Future Makers Hackathon 2026: Powering Uganda to a $500B Economy',
            content: `
        <h2>What is the Future Makers Hackathon 2026?</h2>
        <p>The <strong>Future Makers Hackathon 2026</strong> is Uganda's premier innovation challenge, held as part of <strong>National Science Week 2026</strong>. It invites developers, designers, data scientists, entrepreneurs, researchers, students, and industry professionals to build practical, scalable solutions that accelerate Uganda's journey to a <strong>$500 billion economy</strong>.</p>
        <h2>The Challenge</h2>
        <p>Participants are tasked with building a functional prototype or MVP that:</p>
        <ul>
          <li>Solves real economic challenges facing Uganda today.</li>
          <li>Leverages local innovation and homegrown talent.</li>
          <li>Shows clear potential for scale and meaningful impact.</li>
        </ul>
        <h2>Who Should Apply?</h2>
        <p>This hackathon is open to a wide range of participants:</p>
        <ul>
          <li>Developers, designers, and data scientists</li>
          <li>Entrepreneurs, researchers, and students</li>
          <li>Industry professionals passionate about Uganda's growth</li>
        </ul>
        <p>Teams must have between <strong>2 to 5 members</strong>.</p>
        <h2>Prizes</h2>
        <p>Three winners will receive up to <strong>UGX 300 Million</strong> in project funding, alongside invaluable mentorship and partnership opportunities to bring their solutions to life.</p>
        <blockquote><p>"We are looking for practical, scalable solutions that can accelerate Uganda's journey to a $500B economy." — National Science Week 2026</p></blockquote>
      `,
            author: 'Alice Admin',
            authorRole: 'Science & Innovation Editor',
            authorAvatar: 'https://i.pravatar.cc/150?img=1',
            date: new Date('2026-04-17'),
            category: 'Innovation',
            image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800',
            coverImage: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1400',
            galleryImages: ['https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800'],
            tags: ['hackathon', 'uganda', 'innovation', 'national-science-week', 'startup'],
            readTime: 4,
            isFeatured: true,
            status: 'published',
        },
        {
            slug: 'how-to-apply-future-makers-hackathon-2026',
            title: 'How to Apply for the Future Makers Hackathon 2026',
            content: `
        <h2>Application Deadline</h2>
        <p>The application deadline is <strong>22nd April 2026</strong>. Don't wait — spots are limited and competition is high!</p>
        <h2>How to Apply</h2>
        <p>Send your application to <a href="mailto:info@sti.go.ug">info@sti.go.ug</a> or scan the QR code on the official poster to apply online.</p>
        <h2>Submission Requirements</h2>
        <p>Each team must submit:</p>
        <ul>
          <li><strong>Prototype or MVP</strong> — a working demonstration of your solution.</li>
          <li><strong>Short concept note</strong> — a brief document explaining the problem, solution, and impact.</li>
          <li><strong>Demo pitch</strong> — a written summary of your project and its potential.</li>
        </ul>
        <h2>Event Dates</h2>
        <p>The hackathon runs from <strong>28th April to 3rd May 2026</strong>. Finalists will pitch their solutions to a panel of judges for a chance to win funding and mentorship.</p>
        <blockquote><p>Apply now at <strong>info@sti.go.ug</strong> before 22nd April 2026 and be part of making Uganda the best.</p></blockquote>
      `,
            author: 'Bob Editor',
            authorRole: 'Technology Correspondent',
            authorAvatar: 'https://i.pravatar.cc/150?img=3',
            date: new Date('2026-04-17'),
            category: 'Events',
            image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
            coverImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1400',
            galleryImages: null,
            tags: ['hackathon', 'apply', 'uganda', 'national-science-week', '2026'],
            readTime: 3,
            isFeatured: true,
            status: 'published',
        },
        {
            slug: 'building-solutions-for-ugandas-500b-economy',
            title: 'Building Solutions for Uganda\'s $500B Economy Goal',
            content: `
        <h2>Uganda's Vision for a $500 Billion Economy</h2>
        <p>Uganda has set an ambitious target: grow its economy to <strong>$500 billion</strong>. Achieving this requires homegrown innovation, technology adoption, and scalable entrepreneurship — exactly what the Future Makers Hackathon 2026 aims to spark.</p>
        <h2>Key Sectors to Innovate In</h2>
        <ul>
          <li><strong>AgriTech</strong> — modernising Uganda's agricultural backbone with data and automation.</li>
          <li><strong>FinTech</strong> — expanding financial inclusion for the unbanked population.</li>
          <li><strong>HealthTech</strong> — improving healthcare delivery through digital tools.</li>
          <li><strong>EdTech</strong> — scaling quality education access across all regions.</li>
          <li><strong>Transport & Logistics</strong> — streamlining movement of goods and people.</li>
        </ul>
        <h2>What Makes a Winning Solution?</h2>
        <p>Judges will look for solutions that are practical and immediately deployable, deeply rooted in the Ugandan context, and designed with scalability in mind — capable of growing beyond borders.</p>
        <blockquote><p>Made in Uganda. Built for the world.</p></blockquote>
      `,
            author: null,
            authorRole: null,
            authorAvatar: null,
            date: new Date('2026-04-17'),
            category: 'Innovation',
            image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
            coverImage: null,
            galleryImages: null,
            tags: ['economy', 'uganda', 'innovation', 'startup', 'technology'],
            readTime: 5,
            isFeatured: false,
            status: 'published',
        },
        {
            slug: 'national-science-week-2026-highlights',
            title: 'National Science Week 2026: Celebrating Uganda\'s Innovators',
            content: `
        <h2>What is National Science Week?</h2>
        <p><strong>National Science Week 2026</strong> is Uganda's annual celebration of science, technology, and innovation. Organised under the banner of <em>"Making Uganda the Best"</em>, it brings together the brightest minds from across the country.</p>
        <h2>The Future Makers Hackathon</h2>
        <p>The flagship event of National Science Week 2026 is the <strong>Future Makers Hackathon</strong> — a multi-day innovation sprint where teams compete to build solutions that power Uganda's economy.</p>
        <h2>Why It Matters</h2>
        <p>Science and technology are the engines of economic transformation. National Science Week creates a platform for:</p>
        <ul>
          <li>Young innovators to showcase their talent on a national stage.</li>
          <li>Researchers to connect with industry partners and investors.</li>
          <li>Students to discover career pathways in STEM fields.</li>
          <li>Entrepreneurs to access funding and mentorship networks.</li>
        </ul>
        <h2>Get Involved</h2>
        <p>Whether you're competing in the hackathon or attending as a spectator, National Science Week 2026 is an unmissable event. Contact <a href="mailto:info@sti.go.ug">info@sti.go.ug</a> for more information.</p>
      `,
            author: 'Alice Admin',
            authorRole: 'Science & Innovation Editor',
            authorAvatar: 'https://i.pravatar.cc/150?img=1',
            date: new Date('2026-04-17'),
            category: 'Events',
            image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800',
            coverImage: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1400',
            galleryImages: null,
            tags: ['national-science-week', 'uganda', 'stem', 'innovation', 'hackathon'],
            readTime: 6,
            isFeatured: false,
            status: 'published',
        },
    ];

    for (const blog of blogs) {
        await prisma.blog.upsert({
            where: { slug: blog.slug },
            update: {},
            create: blog,
        });
    }
    console.log('✅ Blogs seeded');
}

main()
    .catch(e => { console.error('❌ Seed failed:', e); process.exit(1); })
    .finally(() => prisma.$disconnect());
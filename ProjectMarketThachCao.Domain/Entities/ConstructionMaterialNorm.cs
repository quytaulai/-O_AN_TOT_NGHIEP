using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ProjectMarketThachCao.Domain.Entities
{
    public class ConstructionMaterialNorm
    {
        [Key]
        public Guid NormId { get; set; } = Guid.NewGuid();

        [Required]
        public Guid ConstructionTypeId { get; set; }
        
        [ForeignKey("ConstructionTypeId")]
        public virtual ConstructionType ConstructionType { get; set; }

        [Required]
        public Guid CategoryId { get; set; }
        
        [ForeignKey("CategoryId")]
        public virtual MaterialCategory MaterialCategory { get; set; }

        [Required]
        [Column(TypeName = "decimal(18, 4)")] // allowing up to 4 decimal places for precise coefficients (e.g., 0.0525)
        public decimal Coefficient { get; set; }

        public bool IsDeleted { get; set; } = false;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }
    }
}

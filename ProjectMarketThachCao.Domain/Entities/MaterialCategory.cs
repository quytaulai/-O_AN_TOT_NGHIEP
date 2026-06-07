using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace ProjectMarketThachCao.Domain.Entities;

public class MaterialCategory
{
    [Key]
    public Guid CategoryId { get; set; }
    public string Name { get; set; } = null!;
    public string? Description { get; set; }
    public bool IsDeleted { get; set; }

    public ICollection<Material> Materials { get; set; } = new List<Material>();
    public ICollection<MaterialNorm> MaterialNorms { get; set; } = new List<MaterialNorm>();
}
